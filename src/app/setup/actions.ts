"use server";

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { saveSmtpFromForm, testSmtpFromForm, type TestEmailResult } from "@/lib/email/settings";
import { createAdminSchema, createDatabaseSchema, firstFieldErrors } from "@/lib/setup/schemas";
import { advanceSetup, getDatabaseStatus } from "@/lib/setup/state";
import { stepPath } from "@/lib/setup/steps";
import type { FormState } from "@/app/_shared/forms/formState";
import { parseAlliancesForm, saveAlliances as saveAlliancesToDb } from "@/lib/alliances";
import { requireAdminSetupStep, requireSetupStep } from "./guard";

function echoValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    const isSecret = key.toLowerCase().includes("password");
    if (typeof value === "string" && !isSecret && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

function invalid(formData: FormData, error: ZodError): FormState {
  return { fieldErrors: firstFieldErrors(error), values: echoValues(formData) };
}

export async function saveDatabase(_prev: FormState, formData: FormData): Promise<FormState> {
  if ((await getDatabaseStatus()) !== "ready") {
    return { error: (await getTranslations("setup"))("databaseNotReady") };
  }
  const { progress } = await requireSetupStep("database");

  const v = await getTranslations("validation");
  const parsed = createDatabaseSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(formData, parsed.error);

  const { publicUrl } = parsed.data;
  await prisma.site.upsert({
    where: { id: "site" },
    create: { publicUrl, setupStep: "admin" },
    update: { publicUrl, ...(progress === "database" && { setupStep: "admin" }) },
  });
  redirect(stepPath("admin"));
}

export async function saveAdmin(_prev: FormState, formData: FormData): Promise<FormState> {
  const { progress, user: currentUser } = await requireSetupStep("admin");

  const [t, v] = await Promise.all([getTranslations("setup"), getTranslations("validation")]);
  const parsed = createAdminSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(formData, parsed.error);

  const { password, username, displayName, email, rank } = parsed.data;
  const profile = { username, displayName, email, rank };
  const existingAdmin = await prisma.user.findFirst({ where: { isSiteAdmin: true } });
  const passwordHash = password ? await hashPassword(password) : undefined;

  let adminId: string;
  if (existingAdmin) {
    const isSignedInAsAdmin = currentUser?.id === existingAdmin.id;
    if (!passwordHash && !isSignedInAsAdmin) {
      return { fieldErrors: { password: t("passwordRequired") }, values: echoValues(formData) };
    }
    await prisma.user.update({
      where: { id: existingAdmin.id },
      data: { ...profile, ...(passwordHash && { passwordHash }) },
    });
    if (passwordHash) {
      await prisma.userSession.updateMany({
        where: { userId: existingAdmin.id },
        data: { revoked: true },
      });
    }
    adminId = existingAdmin.id;
  } else {
    if (!passwordHash) {
      return { fieldErrors: { password: t("passwordRequired") }, values: echoValues(formData) };
    }
    const created = await prisma.user.create({
      data: { ...profile, passwordHash, isSiteAdmin: true },
    });
    adminId = created.id;
  }

  await createSession(adminId);
  await advanceSetup("admin", progress);
  redirect(stepPath("alliances"));
}

export async function saveAlliances(_prev: FormState, formData: FormData): Promise<FormState> {
  const { progress } = await requireAdminSetupStep("alliances");

  const parsed = await parseAlliancesForm(formData);
  if (!parsed.ok) return { fieldErrors: parsed.fieldErrors, values: echoValues(formData) };

  const saved = await saveAlliancesToDb(parsed.main, parsed.farm);
  if (!saved.ok) return { error: saved.error, values: echoValues(formData) };

  await advanceSetup("alliances", progress);
  redirect(stepPath("email"));
}

export async function testEmail(formData: FormData): Promise<TestEmailResult> {
  const { user } = await requireAdminSetupStep("email");
  return testSmtpFromForm(formData, user.email);
}

export async function saveEmail(_prev: FormState, formData: FormData): Promise<FormState> {
  const { progress } = await requireAdminSetupStep("email");

  const result = await saveSmtpFromForm(formData);
  if (!result.ok) return { fieldErrors: result.fieldErrors, values: result.values };

  await advanceSetup("email", progress);
  redirect(stepPath("finish"));
}

export async function skipEmail(): Promise<void> {
  const { progress } = await requireAdminSetupStep("email");
  await advanceSetup("email", progress);
  redirect(stepPath("finish"));
}

export async function finishSetup(): Promise<void> {
  await requireAdminSetupStep("finish");
  await prisma.site.update({ where: { id: "site" }, data: { setupStep: "complete" } });
  redirect("/");
}
