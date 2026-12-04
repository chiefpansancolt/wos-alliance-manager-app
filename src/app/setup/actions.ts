"use server";

import { redirect } from "next/navigation";
import type { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { saveSmtpFromForm, testSmtpFromForm, type TestEmailResult } from "@/lib/email/settings";
import { adminSchema, allianceSchema, databaseSchema, firstFieldErrors } from "@/lib/setup/schemas";
import { advanceSetup, getDatabaseStatus } from "@/lib/setup/state";
import { stepPath } from "@/lib/setup/steps";
import type { FormState } from "@/app/_shared/forms/formState";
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

export async function saveAdmin(_prev: FormState, formData: FormData): Promise<FormState> {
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

export async function saveAlliances(_prev: FormState, formData: FormData): Promise<FormState> {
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

  const kinds = farm?.data ? (["main", "farm"] as const) : (["main"] as const);
  await prisma.user.updateMany({ where: { isSiteAdmin: true }, data: { manages: [...kinds] } });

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
