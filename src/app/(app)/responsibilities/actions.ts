"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireUser } from "@/lib/auth/guards";
import { leaderIds } from "@/lib/responsibilities/queries";
import { createResponsibilitySchema } from "@/lib/responsibilities/schemas";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

const uuid = z.uuid();

function revalidateResponsibilities() {
  revalidatePath("/responsibilities");
  revalidatePath("/chiefs/[id]", "page");
}

/** Keeps only ids that belong to existing R5 or R4 chiefs. */
async function validLeaderIds(values: FormDataEntryValue[]): Promise<string[]> {
  const requested = values.map(String).filter((value) => uuid.safeParse(value).success);
  return (await leaderIds(requested)).map((leader) => leader.id);
}

export async function saveResponsibility(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const [t, v] = await Promise.all([
    getTranslations("responsibilities.errors"),
    getTranslations("validation"),
  ]);
  const parsed = createResponsibilitySchema(v).safeParse({
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
  });
  if (!parsed.success) {
    return {
      fieldErrors: firstFieldErrors(parsed.error),
      values: {
        name: String(formData.get("name") ?? ""),
        description: String(formData.get("description") ?? ""),
      },
    };
  }
  const { name, description } = parsed.data;

  const idField = formData.get("id");
  const existingId = idField ? uuid.safeParse(idField) : null;
  if (existingId && !existingId.success) return { error: t("gone") };

  const sameName = await prisma.responsibility.findFirst({
    where: {
      name: { equals: name, mode: "insensitive" },
      ...(existingId && { id: { not: existingId.data } }),
    },
  });
  if (sameName) {
    return {
      fieldErrors: { name: t("nameExists") },
      values: { name, description },
    };
  }

  const chiefIds = await validLeaderIds(formData.getAll("chiefId"));
  const assignments = chiefIds.map((chiefId) => ({ chiefId }));

  if (existingId?.success) {
    const found = await prisma.responsibility.findUnique({ where: { id: existingId.data } });
    if (!found) return { error: t("gone") };
    await prisma.$transaction([
      prisma.responsibilityAssignment.deleteMany({ where: { responsibilityId: found.id } }),
      prisma.responsibility.update({
        where: { id: found.id },
        data: { name, description, assignments: { create: assignments } },
      }),
    ]);
  } else {
    await prisma.responsibility.create({
      data: { name, description, assignments: { create: assignments } },
    });
  }

  revalidateResponsibilities();
  return {};
}

export async function deleteResponsibility(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const id = uuid.safeParse(formData.get("id"));
  if (id.success) await prisma.responsibility.deleteMany({ where: { id: id.data } });
  revalidateResponsibilities();
  return {};
}

export async function setChiefResponsibilities(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireUser();
  const t = await getTranslations("responsibilities.errors");
  const chiefId = uuid.safeParse(formData.get("chiefId"));
  const chief = chiefId.success
    ? await prisma.chief.findUnique({
        where: { id: chiefId.data },
        select: { id: true, rLevel: true },
      })
    : null;
  if (!chief) return { error: t("chiefGone") };
  if (chief.rLevel !== "R5" && chief.rLevel !== "R4") {
    return { error: t("leadersOnly") };
  }

  const requested = formData
    .getAll("responsibilityId")
    .map(String)
    .filter((v) => uuid.safeParse(v).success);
  const existing = await prisma.responsibility.findMany({
    where: { id: { in: requested } },
    select: { id: true },
  });
  await prisma.$transaction([
    prisma.responsibilityAssignment.deleteMany({ where: { chiefId: chief.id } }),
    prisma.responsibilityAssignment.createMany({
      data: existing.map((responsibility) => ({
        responsibilityId: responsibility.id,
        chiefId: chief.id,
      })),
    }),
  ]);
  revalidateResponsibilities();
  return {};
}
