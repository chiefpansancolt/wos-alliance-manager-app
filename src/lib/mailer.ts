import "server-only";
import nodemailer from "nodemailer";

export interface SmtpConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  fromName: string;
  fromAddress: string;
}

export type MailResult = { ok: true } | { ok: false; error: string };

export async function sendTestEmail(config: SmtpConfig, to: string): Promise<MailResult> {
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
      to,
      subject: "Alliance Tracker test email",
      text: "This is a test email from Alliance Tracker. Your email settings work.",
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not send the email" };
  } finally {
    transport.close();
  }
}
