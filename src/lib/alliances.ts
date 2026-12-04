import "server-only";
import { prisma } from "@/lib/prisma";
import { allianceSchema, firstFieldErrors } from "@/lib/setup/schemas";

type AllianceFields = { name: string; tag: string; serverNumber: number };
type Prefix = "main" | "farm";

function parseOne(formData: FormData, prefix: Prefix) {
  const result = allianceSchema.safeParse({
    name: formData.get(`${prefix}Name`),
    tag: formData.get(`${prefix}Tag`),
    serverNumber: formData.get(`${prefix}ServerNumber`),
  });
  if (result.success) return { data: result.data, errors: {} };

  const errors: Record<string, string> = {};
  for (const [field, message] of Object.entries(firstFieldErrors(result.error))) {
    errors[`${prefix}${field[0].toUpperCase()}${field.slice(1)}`] = message;
  }
  return { data: null, errors };
}

export type AlliancesParse =
  | { ok: true; main: AllianceFields; farm: AllianceFields | null }
  | { ok: false; fieldErrors: Record<string, string> };

/** Reads the main alliance and, when "trackFarm" is on, the farm alliance from a form. */
export function parseAlliancesForm(formData: FormData): AlliancesParse {
  const main = parseOne(formData, "main");
  const farm = formData.get("trackFarm") === "on" ? parseOne(formData, "farm") : null;
  const fieldErrors = { ...main.errors, ...farm?.errors };
  if (Object.keys(fieldErrors).length > 0 || !main.data) return { ok: false, fieldErrors };
  return { ok: true, main: main.data, farm: farm?.data ?? null };
}

export type AlliancesSave = { ok: true } | { ok: false; error: string };

/**
 * Saves the alliances. The farm alliance cannot be dropped while chiefs or events still use it.
 * Site admins always manage every alliance, so their lists are kept in step.
 */
export async function saveAlliances(
  main: AllianceFields,
  farm: AllianceFields | null,
): Promise<AlliancesSave> {
  if (!farm) {
    const [chiefs, events] = await Promise.all([
      prisma.chief.count({ where: { alliance: "farm" } }),
      prisma.event.count({ where: { scope: "farm" } }),
    ]);
    if (chiefs > 0 || events > 0) {
      const parts = [
        chiefs > 0 ? `${chiefs} chief${chiefs === 1 ? "" : "s"}` : null,
        events > 0 ? `${events} event${events === 1 ? "" : "s"}` : null,
      ].filter(Boolean);
      return {
        ok: false,
        error: `The farm alliance still has ${parts.join(" and ")}. Move or remove them first.`,
      };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.alliance.upsert({
      where: { kind: "main" },
      create: { kind: "main", ...main },
      update: main,
    });
    if (farm) {
      await tx.alliance.upsert({
        where: { kind: "farm" },
        create: { kind: "farm", ...farm },
        update: farm,
      });
    } else {
      await tx.alliance.deleteMany({ where: { kind: "farm" } });
      await tx.$executeRaw`UPDATE "User" SET "manages" = array_remove("manages", 'farm'::"AllianceKind")`;
      await tx.$executeRaw`UPDATE "Invite" SET "manages" = array_remove("manages", 'farm'::"AllianceKind")`;
    }
    await tx.user.updateMany({
      where: { isSiteAdmin: true },
      data: { manages: farm ? ["main", "farm"] : ["main"] },
    });
  });
  return { ok: true };
}
