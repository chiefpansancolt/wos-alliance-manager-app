"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireUser } from "@/lib/auth/guards";
import { createChiefSchema, createNoteTextSchema } from "@/lib/chiefs/schemas";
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
