import "server-only";
import { getTranslations } from "next-intl/server";
import nodemailer from "nodemailer";
import type { Locale } from "@/i18n/locales";
import { decrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";

export interface SmtpConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  fromName: string;
  fromAddress: string;
}

export type MailResult = { ok: true } | { ok: false; error: string };

interface Message {
  to: string;
  subject: string;
  text: string;
}

async function deliver(config: SmtpConfig, message: Message): Promise<MailResult> {
  const t = await getTranslations("mail");
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: config.username ? { user: config.username, pass: config.password } : undefined,
  });

  try {
    await transport.sendMail({
      from: { name: config.fromName, address: config.fromAddress },
      ...message,
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : t("sendFailed") };
  } finally {
    transport.close();
  }
}

export async function sendTestEmail(config: SmtpConfig, to: string): Promise<MailResult> {
  const t = await getTranslations("mail");
  return deliver(config, { to, subject: t("testSubject"), text: t("testBody") });
}

/** The saved mail settings, or null when email has not been set up. */
async function loadSmtpConfig(): Promise<SmtpConfig | null> {
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });
  if (!saved) return null;
  return {
    host: saved.host,
    port: saved.port,
    username: saved.username ?? undefined,
    password: saved.passwordEncrypted ? decrypt(saved.passwordEncrypted) : undefined,
    fromName: saved.fromName,
    fromAddress: saved.fromAddress,
  };
}

/** Sends in the language of the leader who invited, because the invited person has no saved language yet. */
export async function sendInviteEmail(invite: {
  to: string;
  displayName: string;
  rank: string;
  link: string;
  expiresOn: string;
  invitedBy: string;
}): Promise<MailResult> {
  const t = await getTranslations("mail");
  const config = await loadSmtpConfig();
  if (!config) return { ok: false, error: t("notSetUp") };

  return deliver(config, {
    to: invite.to,
    subject: t("inviteSubject"),
    text: [
      t("greeting", { name: invite.displayName }),
      "",
      t("inviteIntro", { invitedBy: invite.invitedBy, rank: invite.rank }),
      t("inviteCreate"),
      invite.link,
      "",
      t("inviteExpiry", { date: invite.expiresOn }),
    ].join("\n"),
  });
}

/** Sends in the language saved by the person who is resetting their password. */
export async function sendPasswordResetEmail(reset: {
  to: string;
  displayName: string;
  locale: Locale;
  link: string;
  validForHours: number;
  requestedBy: string;
}): Promise<MailResult> {
  const config = await loadSmtpConfig();
  if (!config) return { ok: false, error: (await getTranslations("mail"))("notSetUp") };
  const t = await getTranslations({ locale: reset.locale, namespace: "mail" });
  return deliver(config, {
    to: reset.to,
    subject: t("resetSubject"),
    text: [
      t("greeting", { name: reset.displayName }),
      "",
      t("resetIntro", { requestedBy: reset.requestedBy }),
      reset.link,
      "",
      t("resetExpiry", { hours: reset.validForHours, amount: String(reset.validForHours) }),
      t("resetNote"),
    ].join("\n"),
  });
}
