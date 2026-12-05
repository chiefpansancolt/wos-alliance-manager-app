"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireUser } from "@/lib/auth/guards";
import { createStockMessageSchema } from "@/lib/messages/schemas";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

const uuid = z.uuid();

export async function saveStockMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const [t, v] = await Promise.all([
    getTranslations("messages.errors"),
    getTranslations("validation"),
  ]);
  const values = {
    title: String(formData.get("title") ?? ""),
    body: String(formData.get("body") ?? ""),
  };
  const parsed = createStockMessageSchema(v).safeParse(values);
  if (!parsed.success) return { fieldErrors: firstFieldErrors(parsed.error), values };

  const idField = formData.get("id");
  if (!idField) {
    await prisma.stockMessage.create({ data: parsed.data });
  } else {
    const id = uuid.safeParse(idField);
    const updated = id.success
      ? await prisma.stockMessage.updateMany({ where: { id: id.data }, data: parsed.data })
      : { count: 0 };
    if (updated.count === 0) return { error: t("gone") };
  }
  revalidatePath("/messages");
  return {};
}

export async function deleteStockMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser();
  const id = uuid.safeParse(formData.get("id"));
  if (id.success) await prisma.stockMessage.deleteMany({ where: { id: id.data } });
  revalidatePath("/messages");
  return {};
}
