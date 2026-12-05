import "server-only";
import { getTranslations } from "next-intl/server";
import { decrypt, encrypt } from "@/lib/crypto";
import { sendTestEmail, type SmtpConfig } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { createEmailSchema, firstFieldErrors, type EmailInput } from "@/lib/setup/schemas";

export interface TestEmailResult {
  status: "success" | "error";
  message: string;
}

export type SmtpSaveResult =
  { ok: true } | { ok: false; fieldErrors: Record<string, string>; values: Record<string, string> };

/** A blank password keeps the saved one, as long as the login name is unchanged. */
async function resolveSmtpPassword(input: EmailInput): Promise<string | undefined> {
  if (input.password) return input.password;
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });
  const reusesSavedLogin = saved?.username === (input.username ?? null);
  return saved?.passwordEncrypted && reusesSavedLogin
    ? decrypt(saved.passwordEncrypted)
    : undefined;
}

export async function testSmtpFromForm(formData: FormData, to: string): Promise<TestEmailResult> {
  const [v, t] = await Promise.all([getTranslations("validation"), getTranslations("settings")]);
  const parsed = createEmailSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: v("fillEmailFirst") };
  }
  const config: SmtpConfig = { ...parsed.data, password: await resolveSmtpPassword(parsed.data) };
  const result = await sendTestEmail(config, to);
  return result.ok
    ? { status: "success", message: t("testSent", { to }) }
    : { status: "error", message: result.error };
}

export async function saveSmtpFromForm(formData: FormData): Promise<SmtpSaveResult> {
  const v = await getTranslations("validation");
  const parsed = createEmailSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const values: Record<string, string> = {};
    for (const [key, value] of formData.entries()) {
      const isSecret = key.toLowerCase().includes("password");
      if (typeof value === "string" && !isSecret && !key.startsWith("$")) values[key] = value;
    }
    return { ok: false, fieldErrors: firstFieldErrors(parsed.error), values };
  }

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
  return { ok: true };
}
