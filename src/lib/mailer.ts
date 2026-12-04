import "server-only";
import nodemailer from "nodemailer";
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
    return { ok: false, error: err instanceof Error ? err.message : "Could not send the email" };
  } finally {
    transport.close();
  }
}

export function sendTestEmail(config: SmtpConfig, to: string): Promise<MailResult> {
  return deliver(config, {
    to,
    subject: "Alliance Tracker test email",
    text: "This is a test email from Alliance Tracker. Your email settings work.",
  });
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

export async function sendInviteEmail(invite: {
  to: string;
  displayName: string;
  rank: string;
  link: string;
  expiresOn: string;
  invitedBy: string;
}): Promise<MailResult> {
  const config = await loadSmtpConfig();
  if (!config) return { ok: false, error: "Email is not set up yet." };

  return deliver(config, {
    to: invite.to,
    subject: "You are invited to join Alliance Tracker",
    text: [
      `Hi ${invite.displayName},`,
      "",
      `${invite.invitedBy} invited you to join the Alliance Tracker leadership team as ${invite.rank}.`,
      "Create your account with this link:",
      invite.link,
      "",
      `The link works once and expires on ${invite.expiresOn}.`,
    ].join("\n"),
  });
}

export async function sendPasswordResetEmail(reset: {
  to: string;
  displayName: string;
  link: string;
  validForHours: number;
  requestedBy: string;
}): Promise<MailResult> {
  const config = await loadSmtpConfig();
  if (!config) return { ok: false, error: "Email is not set up yet." };

  return deliver(config, {
    to: reset.to,
    subject: "Reset your Alliance Tracker password",
    text: [
      `Hi ${reset.displayName},`,
      "",
      `${reset.requestedBy} sent you a link to set a new Alliance Tracker password:`,
      reset.link,
      "",
      `The link works once and expires in ${reset.validForHours} hour${reset.validForHours === 1 ? "" : "s"}.`,
      "Your current password keeps working until you use the link. If you did not expect this email, you can ignore it.",
    ].join("\n"),
  });
}
