import "server-only";
import { cookies, headers } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";
import { prisma } from "@/lib/prisma";
import { localeOf } from "@/i18n/locales";
import { writeLocaleCookie, writePreferencesCookie } from "@/lib/preferencesServer";
import type { User } from "@/generated/prisma/client";

const SESSION_IDLE_MS = 24 * 60 * 60 * 1000;
const LAST_ACTIVE_WRITE_INTERVAL_MS = 60 * 1000;

interface SessionCookieData {
  sessionId?: string;
}

const sessionOptions: SessionOptions = {
  cookieName: "wos_alliance_session",
  password: process.env.SESSION_SECRET!,
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
};

async function getCookieSession() {
  return getIronSession<SessionCookieData>(await cookies(), sessionOptions);
}

export async function createSession(userId: string): Promise<void> {
  const h = await headers();
  const device = h.get("user-agent") ?? undefined;
  const ipAddress =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? undefined;

  const cookieSession = await getCookieSession();
  const previousSessionId = cookieSession.sessionId;

  const dbSession = await prisma.userSession.create({ data: { userId, device, ipAddress } });
  // A new sign-in must not leave the browser's earlier session alive.
  if (previousSessionId) {
    await prisma.userSession.updateMany({
      where: { id: previousSessionId },
      data: { revoked: true },
    });
  }

  cookieSession.sessionId = dbSession.id;
  await cookieSession.save();

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { theme: true, dateFormat: true, numberFormat: true, language: true },
  });
  await writePreferencesCookie(user);
  await writeLocaleCookie(localeOf(user.language));
}

export async function getCurrentSessionId(): Promise<string | null> {
  return (await getCookieSession()).sessionId ?? null;
}

export async function getCurrentUser(): Promise<User | null> {
  const { sessionId } = await getCookieSession();
  if (!sessionId) return null;

  const dbSession = await prisma.userSession.findUnique({
    where: { id: sessionId },
    include: { user: true },
  });
  if (!dbSession || dbSession.revoked) return null;

  const idleMs = Date.now() - dbSession.lastActiveAt.getTime();
  if (idleMs > SESSION_IDLE_MS) return null;

  if (idleMs > LAST_ACTIVE_WRITE_INTERVAL_MS) {
    await prisma.userSession.update({
      where: { id: sessionId },
      data: { lastActiveAt: new Date() },
    });
  }
  return dbSession.user;
}

export async function destroySession(): Promise<void> {
  const cookieSession = await getCookieSession();
  const { sessionId } = cookieSession;
  cookieSession.destroy();
  if (sessionId) {
    await prisma.userSession.updateMany({ where: { id: sessionId }, data: { revoked: true } });
  }
}
