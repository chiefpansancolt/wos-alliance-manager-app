import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isGameLookupConfigured, lookupPlayers } from "./client";

vi.mock("server-only", () => ({}));

type Reply = { status?: number; body?: unknown };

function player(id: number, overrides: Record<string, unknown> = {}) {
  return {
    player: {
      chief_id: id,
      nick_name: `Chief ${id}`,
      power: 1000 + id,
      furnace_level: 56,
      avatar_url: "https://avatars.example/a.png",
      ...overrides,
    },
  };
}

function batch(players: ReturnType<typeof player>[], extra: Record<string, number[]> = {}) {
  return { players, not_found: [], pending: [], ...extra };
}

/** Every request is answered from the queue. Nothing here reaches the network. */
function mockFetch(replies: Reply[]) {
  const calls: string[] = [];
  const queue = [...replies];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      calls.push(String(url));
      const reply = queue.shift();
      if (!reply) throw new Error("unexpected extra request");
      return new Response(JSON.stringify(reply.body ?? {}), { status: reply.status ?? 200 });
    }),
  );
  return calls;
}

const idsFrom = (count: number, start = 1) =>
  Array.from({ length: count }, (_, i) => String(start + i));

beforeEach(() => {
  vi.stubEnv("FROSTY_KEY", "wos_test_key");
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network is off in tests")));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("isGameLookupConfigured", () => {
  it("follows FROSTY_KEY", () => {
    expect(isGameLookupConfigured()).toBe(true);
    vi.stubEnv("FROSTY_KEY", "");
    expect(isGameLookupConfigured()).toBe(false);
  });
});

describe("lookupPlayers", () => {
  it("sends the ids in batches of 50 with the key", async () => {
    const calls = mockFetch([{ body: batch([]) }, { body: batch([]) }, { body: batch([]) }]);
    await lookupPlayers(idsFrom(120));

    expect(calls).toHaveLength(3);
    expect(calls[0].split("ids=")[1].split(",")).toHaveLength(50);
    expect(calls[2].split("ids=")[1].split(",")).toHaveLength(20);
    const init = vi.mocked(fetch).mock.calls[0][1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer wos_test_key");
  });

  it("maps players and converts the furnace level", async () => {
    mockFetch([{ body: batch([player(7)]) }]);
    const result = await lookupPlayers(["7"]);

    expect(result.stoppedBecause).toBeNull();
    expect(result.players).toEqual([
      {
        gameId: "7",
        name: "Chief 7",
        power: 1007,
        furnaceLevel: 35,
        avatarUrl: "https://avatars.example/a.png",
      },
    ]);
  });

  it("keeps not found and pending ids apart", async () => {
    mockFetch([{ body: batch([player(1)], { not_found: [2], pending: [3] }) }]);
    const result = await lookupPlayers(["1", "2", "3"]);

    expect(result.notFound).toEqual(["2"]);
    expect(result.pending).toEqual(["3"]);
  });

  it("resolves a default avatar path against the API host", async () => {
    mockFetch([
      { body: batch([player(1, { avatar_url: "/assets/icons/hero_headpic_50003.png" })]) },
    ]);
    const { players } = await lookupPlayers(["1"]);

    expect(players[0].avatarUrl).toBe(
      "https://api.whiteoutstats.com/assets/icons/hero_headpic_50003.png",
    );
  });

  it.each([["http://insecure.example/a.png"], ["javascript:alert(1)"], [null]])(
    "drops the avatar %s",
    async (avatar) => {
      mockFetch([{ body: batch([player(1, { avatar_url: avatar })]) }]);
      expect((await lookupPlayers(["1"])).players[0].avatarUrl).toBeNull();
    },
  );

  it("stops at a rate limit and keeps the earlier batches", async () => {
    const calls = mockFetch([{ body: batch([player(1)]) }, { status: 429 }]);
    const result = await lookupPlayers(idsFrom(120));

    expect(calls).toHaveLength(2);
    expect(result.stoppedBecause).toBe("rateLimited");
    expect(result.players.map((p) => p.gameId)).toEqual(["1"]);
  });

  it.each([[401], [403]])("reports a rejected key for %i", async (status) => {
    mockFetch([{ status }]);
    expect((await lookupPlayers(["1"])).stoppedBecause).toBe("rejected");
  });

  it("reports unreachable for a server error, a network error and a bad response", async () => {
    mockFetch([{ status: 500 }]);
    expect((await lookupPlayers(["1"])).stoppedBecause).toBe("unreachable");

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect((await lookupPlayers(["1"])).stoppedBecause).toBe("unreachable");

    mockFetch([{ body: { players: "nope" } }]);
    expect((await lookupPlayers(["1"])).stoppedBecause).toBe("unreachable");
  });

  it("makes no request without a key", async () => {
    vi.stubEnv("FROSTY_KEY", "");
    const calls = mockFetch([]);
    const result = await lookupPlayers(["1"]);

    expect(calls).toHaveLength(0);
    expect(result.stoppedBecause).toBe("rejected");
  });
});
