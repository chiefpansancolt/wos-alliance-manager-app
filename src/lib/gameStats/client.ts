import "server-only";
import { z } from "zod";
import { furnaceFromGameLevel } from "@/lib/chiefs/labels";

const ORIGIN = "https://api.whiteoutstats.com";
const BASE_URL = `${ORIGIN}/v1`;
const BATCH_SIZE = 50;
const REQUEST_TIMEOUT_MS = 20_000;

interface GamePlayer {
  gameId: string;
  name: string;
  power: number;
  furnaceLevel: number;
  avatarUrl: string | null;
}

type LookupStop = "rateLimited" | "rejected" | "unreachable";

export interface LookupResult {
  players: GamePlayer[];
  notFound: string[];
  pending: string[];
  stoppedBecause: LookupStop | null;
}

const batchResponse = z.object({
  players: z.array(
    z.object({
      player: z.object({
        chief_id: z.number(),
        nick_name: z.string().min(1),
        power: z.number(),
        furnace_level: z.number(),
        avatar_url: z.string().nullable(),
      }),
    }),
  ),
  not_found: z.array(z.number()),
  pending: z.array(z.number()),
});

/** Default avatars come as a path on the API host. Anything that is not https is dropped. */
function avatarUrlOf(value: string | null): string | null {
  if (!value) return null;
  if (value.startsWith("/")) return `${ORIGIN}${value}`;
  return value.startsWith("https://") ? value : null;
}

export function isGameLookupConfigured(): boolean {
  return Boolean(process.env.FROSTY_KEY);
}

function chunk<T>(items: T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let start = 0; start < items.length; start += size)
    groups.push(items.slice(start, start + size));
  return groups;
}

async function fetchBatch(ids: string[], key: string) {
  const response = await fetch(`${BASE_URL}/players?ids=${ids.join(",")}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });
  if (response.status === 429) return "rateLimited" as const;
  if (response.status === 401 || response.status === 403) return "rejected" as const;
  if (!response.ok) return "unreachable" as const;
  const parsed = batchResponse.safeParse(await response.json());
  return parsed.success ? parsed.data : ("unreachable" as const);
}

/** Looks chiefs up by their game ID. Stops at the first failed batch and keeps what it already has. */
export async function lookupPlayers(gameIds: string[]): Promise<LookupResult> {
  const result: LookupResult = { players: [], notFound: [], pending: [], stoppedBecause: null };
  const key = process.env.FROSTY_KEY;
  if (!key) return { ...result, stoppedBecause: "rejected" };

  for (const ids of chunk(gameIds, BATCH_SIZE)) {
    let batch: Awaited<ReturnType<typeof fetchBatch>>;
    try {
      batch = await fetchBatch(ids, key);
    } catch {
      return { ...result, stoppedBecause: "unreachable" };
    }
    if (typeof batch === "string") return { ...result, stoppedBecause: batch };

    for (const { player } of batch.players) {
      result.players.push({
        gameId: String(player.chief_id),
        name: player.nick_name,
        power: player.power,
        furnaceLevel: furnaceFromGameLevel(player.furnace_level),
        avatarUrl: avatarUrlOf(player.avatar_url),
      });
    }
    result.notFound.push(...batch.not_found.map(String));
    result.pending.push(...batch.pending.map(String));
  }
  return result;
}
