"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { decrypt, encrypt } from "@/lib/crypto";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { sendTestEmail, type SmtpConfig } from "@/lib/mailer";
import {
  adminSchema,
  allianceSchema,
  databaseSchema,
  emailSchema,
  firstFieldErrors,
  type EmailInput,
} from "@/lib/setup/schemas";
import { advanceSetup, getDatabaseStatus } from "@/lib/setup/state";
import { stepPath } from "@/lib/setup/steps";
import type { SetupActionState } from "./formState";
import { requireAdminSetupStep, requireSetupStep } from "./guard";

function echoValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    const isSecret = key.toLowerCase().includes("password");
    if (typeof value === "string" && !isSecret && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

function invalid(formData: FormData, error: ZodError): SetupActionState {
  return { fieldErrors: firstFieldErrors(error), values: echoValues(formData) };
}

export async function saveDatabase(
  _prev: SetupActionState,
  formData: FormData,
): Promise<SetupActionState> {
  if ((await getDatabaseStatus()) !== "ready") {
    return { error: "The database is not ready. Fix the status above, then reload this page." };
  }
  const { progress } = await requireSetupStep("database");

  const parsed = databaseSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(formData, parsed.error);

  const { publicUrl } = parsed.data;
  await prisma.site.upsert({
    where: { id: "site" },
    create: { publicUrl, setupStep: "admin" },
    update: { publicUrl, ...(progress === "database" && { setupStep: "admin" }) },
  });
  redirect(stepPath("admin"));
}

export async function saveAdmin(
  _prev: SetupActionState,
  formData: FormData,
): Promise<SetupActionState> {
  const { progress, user: currentUser } = await requireSetupStep("admin");

  const parsed = adminSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(formData, parsed.error);

  const { password, username, displayName, email, rank } = parsed.data;
  const profile = { username, displayName, email, rank };
  const existingAdmin = await prisma.user.findFirst({ where: { isSiteAdmin: true } });
  const passwordHash = password ? await hashPassword(password) : undefined;

  let adminId: string;
  if (existingAdmin) {
    const isSignedInAsAdmin = currentUser?.id === existingAdmin.id;
    if (!passwordHash && !isSignedInAsAdmin) {
      return { fieldErrors: { password: "Password is required" }, values: echoValues(formData) };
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
      return { fieldErrors: { password: "Password is required" }, values: echoValues(formData) };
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

function parseAlliance(formData: FormData, prefix: "main" | "farm") {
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

export async function saveAlliances(
  _prev: SetupActionState,
  formData: FormData,
): Promise<SetupActionState> {
  const { progress } = await requireAdminSetupStep("alliances");

  const main = parseAlliance(formData, "main");
  const trackFarm = formData.get("trackFarm") === "on";
  const farm = trackFarm ? parseAlliance(formData, "farm") : null;

  const fieldErrors = { ...main.errors, ...farm?.errors };
  if (Object.keys(fieldErrors).length > 0 || !main.data) {
    return { fieldErrors, values: echoValues(formData) };
  }

  await prisma.$transaction(async (tx) => {
    await tx.alliance.upsert({
      where: { kind: "main" },
      create: { kind: "main", ...main.data },
      update: main.data,
    });
    if (farm?.data) {
      await tx.alliance.upsert({
        where: { kind: "farm" },
        create: { kind: "farm", ...farm.data },
        update: farm.data,
      });
    } else {
      await tx.alliance.deleteMany({ where: { kind: "farm" } });
    }
  });

  await advanceSetup("alliances", progress);
  redirect(stepPath("email"));
}

export interface TestEmailResult {
  status: "success" | "error";
  message: string;
}

async function resolveSmtpPassword(input: EmailInput): Promise<string | undefined> {
  if (input.password) return input.password;
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });
  const reusesSavedLogin = saved?.username === (input.username ?? null);
  return saved?.passwordEncrypted && reusesSavedLogin
    ? decrypt(saved.passwordEncrypted)
    : undefined;
}

export async function testEmail(formData: FormData): Promise<TestEmailResult> {
  const { user } = await requireAdminSetupStep("email");

  const parsed = emailSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: "Fill in the email settings above before sending a test." };
  }

  const config: SmtpConfig = { ...parsed.data, password: await resolveSmtpPassword(parsed.data) };
  const result = await sendTestEmail(config, user.email);
  return result.ok
    ? { status: "success", message: `Test email sent to ${user.email}.` }
    : { status: "error", message: result.error };
}

export async function saveEmail(
  _prev: SetupActionState,
  formData: FormData,
): Promise<SetupActionState> {
  const { progress } = await requireAdminSetupStep("email");

  const parsed = emailSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return invalid(formData, parsed.error);

  const { host, port, username, fromName, fromAddress } = parsed.data;
  const password = await resolveSmtpPassword(parsed.data);
  const data = {
    host,
    port,
    fromName,
    fromAddress,
    username: username ?? null,
    passwordEncrypted: username && password ? encrypt(password) : null,
  };
  await prisma.smtpSettings.upsert({
    where: { id: "smtp" },
    create: { id: "smtp", ...data },
    update: data,
  });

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
