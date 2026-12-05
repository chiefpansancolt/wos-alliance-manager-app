import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import type { Validation } from "@/i18n/validation";
import { prisma } from "@/lib/prisma";
import { createAllianceSchema, firstFieldErrors } from "@/lib/setup/schemas";

type AllianceFields = { name: string; tag: string; serverNumber: number };
type Prefix = "main" | "farm";

function parseOne(formData: FormData, prefix: Prefix, v: Validation) {
  const result = createAllianceSchema(v).safeParse({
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
export async function parseAlliancesForm(formData: FormData): Promise<AlliancesParse> {
  const v = await getTranslations("validation");
  const main = parseOne(formData, "main", v);
  const farm = formData.get("trackFarm") === "on" ? parseOne(formData, "farm", v) : null;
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
      const t = await getTranslations("settings");
      const parts = [
        chiefs > 0 ? t("chiefCount", { count: chiefs, amount: String(chiefs) }) : null,
        events > 0 ? t("eventCount", { count: events, amount: String(events) }) : null,
      ].filter((part) => part !== null);
      const list = new Intl.ListFormat(await getLocale(), { type: "conjunction" }).format(parts);
      return { ok: false, error: t("farmInUse", { parts: list }) };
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
