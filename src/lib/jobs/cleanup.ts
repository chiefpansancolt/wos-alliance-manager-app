import { prisma } from "@/lib/prisma";

const DAY_MS = 24 * 60 * 60 * 1000;

/** A session stops working after one idle day. The row stays a week longer, then it goes. */
export const SESSION_RETENTION_DAYS = 7;

/** The Leadership page lists an expired invite, so it stays visible for a month before it goes. */
export const INVITE_RETENTION_DAYS = 30;

export interface CleanupResult {
  sessions: number;
  invites: number;
  resetLinks: number;
}

/** Deletes sessions, invites, and password reset links that can no longer be used. */
export async function removeStaleRecords(now: Date = new Date()): Promise<CleanupResult> {
  const [sessions, invites, resetLinks] = await Promise.all([
    prisma.userSession.deleteMany({
      where: { lastActiveAt: { lt: new Date(now.getTime() - SESSION_RETENTION_DAYS * DAY_MS) } },
    }),
    prisma.invite.deleteMany({
      where: { expiresAt: { lt: new Date(now.getTime() - INVITE_RETENTION_DAYS * DAY_MS) } },
    }),
    prisma.passwordResetToken.deleteMany({ where: { expiresAt: { lt: now } } }),
  ]);
  return { sessions: sessions.count, invites: invites.count, resetLinks: resetLinks.count };
}
