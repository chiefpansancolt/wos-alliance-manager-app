"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireSiteAdmin, requireUser } from "@/lib/auth/guards";
import { parseChiefImport, type ImportProblem } from "@/lib/chiefs/bulkImport";
import { MIN_FURNACE_LEVEL } from "@/lib/chiefs/labels";
import { createChiefSchema, createNoteTextSchema } from "@/lib/chiefs/schemas";
import { DEFAULT_TIME_ZONE } from "@/lib/timeZones";
import { differsFromGame } from "@/lib/gameStats/changes";
import { lookupPlayers, isGameLookupConfigured } from "@/lib/gameStats/client";
import { getViewing } from "@/lib/viewing";
import { listAllianceKinds } from "@/lib/chiefs/queries";
import { isLeaderLevel } from "@/lib/responsibilities/leaders";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

const uuid = z.uuid();

function echoValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

function fieldError(formData: FormData, field: string, message: string): FormState {
  return { fieldErrors: { [field]: message }, values: echoValues(formData) };
}

async function validateChief(formData: FormData, selfId?: string) {
  const [t, v] = await Promise.all([
    getTranslations("chiefs.errors"),
    getTranslations("validation"),
  ]);
  const parsed = createChiefSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      failure: { fieldErrors: firstFieldErrors(parsed.error), values: echoValues(formData) },
    };
  }
  const chief = parsed.data;

  const alliance = await prisma.alliance.findUnique({ where: { kind: chief.alliance } });
  if (!alliance) {
    return { failure: fieldError(formData, "alliance", t("allianceNotSetUp")) };
  }

  const sameId = await prisma.chief.findUnique({ where: { gameId: chief.gameId } });
  if (sameId && sameId.id !== selfId) {
    return { failure: fieldError(formData, "gameId", t("gameIdExists")) };
  }

  if (chief.accountType === "farm") {
    const main = chief.mainChiefId
      ? await prisma.chief.findUnique({ where: { id: chief.mainChiefId } })
      : null;
    if (!main || main.accountType !== "main" || main.id === selfId) {
      return { failure: fieldError(formData, "mainChiefId", t("chooseMainAccount")) };
    }
    if (selfId) {
      const farms = await prisma.chief.count({ where: { mainChiefId: selfId } });
      if (farms > 0) {
        return {
          failure: fieldError(formData, "accountType", t("hasLinkedFarms")),
        };
      }
    }
  }

  return {
    data: {
      name: chief.name,
      gameId: chief.gameId,
      rLevel: chief.rLevel,
      furnaceLevel: chief.furnaceLevel,
      power: BigInt(chief.power),
      region: chief.region,
      alliance: chief.alliance,
      accountType: chief.accountType,
      mainChiefId: chief.accountType === "farm" ? (chief.mainChiefId ?? null) : null,
      status: chief.status,
    },
  };
}

export async function createChief(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const result = await validateChief(formData);
  if (result.failure) return result.failure;

  const chief = await prisma.chief.create({ data: result.data });
  redirect(`/chiefs/${chief.id}`);
}

export async function updateChief(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const id = uuid.safeParse(formData.get("id"));
  if (!id.success || !(await prisma.chief.findUnique({ where: { id: id.data } }))) {
    return { error: (await getTranslations("chiefs.errors"))("chiefGone") };
  }
  const result = await validateChief(formData, id.data);
  if (result.failure) return result.failure;

  await prisma.$transaction([
    prisma.chief.update({ where: { id: id.data }, data: result.data }),
    // Responsibilities belong to R5 and R4 chiefs only, so a demoted chief gives theirs up.
    ...(isLeaderLevel(result.data.rLevel)
      ? []
      : [prisma.responsibilityAssignment.deleteMany({ where: { chiefId: id.data } })]),
  ]);
  redirect(`/chiefs/${id.data}`);
}

export async function removeChief(formData: FormData): Promise<void> {
  await requireUser();
  const id = uuid.safeParse(formData.get("id"));
  if (id.success) {
    await prisma.chief.deleteMany({ where: { id: id.data } });
  }
  redirect("/chiefs");
}

export interface ImportState extends FormState {
  problems?: ImportProblem[];
  /** Set after a check or an import. Counts of chiefs by what happens to them. */
  counts?: { fresh: number; onRoster: number; repeated: number };
  imported?: boolean;
}

/**
 * Adds chiefs from pasted `name,ID` lines. The game ID is the unique key, so an ID that is already
 * on the roster or repeated in the paste never creates a second chief. Nothing is written while any
 * line is invalid.
 */
export async function importChiefs(_prev: ImportState, formData: FormData): Promise<ImportState> {
  await requireUser();
  const [t, v] = await Promise.all([
    getTranslations("chiefs.import"),
    getTranslations("validation"),
  ]);
  const text = String(formData.get("text") ?? "");
  const values = { text };

  const alliance = z
    .enum(["main", "farm"], { message: v("chooseAlliance") })
    .safeParse(formData.get("alliance"));
  if (!alliance.success) {
    return { fieldErrors: { alliance: alliance.error.issues[0].message }, values };
  }
  if (!(await prisma.alliance.findUnique({ where: { kind: alliance.data } }))) {
    return { error: (await getTranslations("chiefs.errors"))("allianceNotSetUp"), values };
  }

  const parsed = parseChiefImport(text);
  if (parsed.problems.length > 0) return { problems: parsed.problems, values };
  if (parsed.rows.length === 0) return { error: t("nothingToImport"), values };

  const known = await prisma.chief.findMany({
    where: { gameId: { in: parsed.rows.map((row) => row.gameId) } },
    select: { gameId: true },
  });
  const knownIds = new Set(known.map((chief) => chief.gameId));
  const fresh = parsed.rows.filter((row) => !knownIds.has(row.gameId));
  const counts = {
    fresh: fresh.length,
    onRoster: parsed.rows.length - fresh.length,
    repeated: parsed.repeatedInPaste,
  };
  if (formData.get("intent") !== "import") return { counts, values };

  await prisma.chief.createMany({
    data: fresh.map((row) => ({
      name: row.name,
      gameId: row.gameId,
      rLevel: "R3" as const,
      furnaceLevel: MIN_FURNACE_LEVEL,
      power: BigInt(0),
      region: DEFAULT_TIME_ZONE,
      alliance: alliance.data,
      accountType: "main" as const,
      status: "active" as const,
    })),
    skipDuplicates: true,
  });
  revalidatePath("/chiefs", "layout");
  return { counts, imported: true };
}

export interface RefreshState extends FormState {
  summary?: string;
}

/** Updates name, power, furnace level and avatar from the game for every chief in the current view. */
export async function refreshChiefsFromGame(): Promise<RefreshState> {
  await requireSiteAdmin();
  const t = await getTranslations("chiefs.refresh");
  if (!isGameLookupConfigured()) return { error: t("needsKey") };

  const hasFarmAlliance = (await listAllianceKinds()).includes("farm");
  const viewing = await getViewing(hasFarmAlliance);
  const chiefs = await prisma.chief.findMany({
    where: viewing === "both" ? {} : { alliance: viewing },
    select: {
      id: true,
      gameId: true,
      name: true,
      power: true,
      furnaceLevel: true,
      avatarUrl: true,
    },
  });
  const lookup = await lookupPlayers(chiefs.map((chief) => chief.gameId));

  const byGameId = new Map(lookup.players.map((player) => [player.gameId, player]));
  const syncedAt = new Date();
  let updated = 0;
  const writes = chiefs.flatMap((chief) => {
    const player = byGameId.get(chief.gameId);
    if (!player) return [];
    if (differsFromGame(chief, player)) updated += 1;
    return [
      prisma.chief.update({
        where: { id: chief.id },
        data: {
          name: player.name,
          power: BigInt(player.power),
          furnaceLevel: player.furnaceLevel,
          avatarUrl: player.avatarUrl,
          gameSyncedAt: syncedAt,
        },
      }),
    ];
  });
  await prisma.$transaction(writes);
  revalidatePath("/chiefs", "layout");

  const summary = [
    t("done", {
      checked: String(chiefs.length),
      updated: String(updated),
      missing: String(lookup.notFound.length),
    }),
    lookup.pending.length > 0 ? t("pending", { count: String(lookup.pending.length) }) : null,
  ]
    .filter((part) => part !== null)
    .join(" ");
  if (lookup.stoppedBecause) {
    return { error: `${summary} ${t(lookup.stoppedBecause)}`.trim(), summary };
  }
  return { saved: true, summary };
}

export async function addNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const [t, v] = await Promise.all([
    getTranslations("chiefs.errors"),
    getTranslations("validation"),
  ]);
  const chiefId = uuid.safeParse(formData.get("chiefId"));
  const text = createNoteTextSchema(v).safeParse(formData.get("text") ?? "");
  if (!text.success) return { fieldErrors: { text: text.error.issues[0].message } };
  if (!chiefId.success || !(await prisma.chief.findUnique({ where: { id: chiefId.data } }))) {
    return { error: t("chiefGone") };
  }

  await prisma.chiefNote.create({
    data: { chiefId: chiefId.data, authorId: user.id, text: text.data },
  });
  revalidatePath(`/chiefs/${chiefId.data}`);
  return {};
}

async function findEditableNote(noteId: unknown) {
  const user = await requireUser();
  const id = uuid.safeParse(noteId);
  const note = id.success ? await prisma.chiefNote.findUnique({ where: { id: id.data } }) : null;
  const allowed = note !== null && (user.isSiteAdmin || note.authorId === user.id);
  return { note, allowed };
}

export async function updateNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const [t, v] = await Promise.all([
    getTranslations("chiefs.errors"),
    getTranslations("validation"),
  ]);
  const text = createNoteTextSchema(v).safeParse(formData.get("text") ?? "");
  if (!text.success) return { fieldErrors: { text: text.error.issues[0].message } };

  const { note, allowed } = await findEditableNote(formData.get("noteId"));
  if (!note) return { error: t("noteGone") };
  if (!allowed) return { error: t("editOwnNotes") };

  await prisma.chiefNote.update({ where: { id: note.id }, data: { text: text.data } });
  revalidatePath(`/chiefs/${note.chiefId}`);
  return {};
}

export async function deleteNote(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = await getTranslations("chiefs.errors");
  const { note, allowed } = await findEditableNote(formData.get("noteId"));
  if (!note) return {};
  if (!allowed) return { error: t("deleteOwnNotes") };

  await prisma.chiefNote.delete({ where: { id: note.id } });
  revalidatePath(`/chiefs/${note.chiefId}`);
  return {};
}
