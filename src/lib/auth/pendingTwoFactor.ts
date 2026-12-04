import "server-only";
import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";

const PENDING_SECONDS = 5 * 60;

interface PendingData {
  userId?: string;
  next?: string;
}

const options: SessionOptions = {
  cookieName: "wos_pending_2fa",
  password: process.env.SESSION_SECRET!,
  ttl: PENDING_SECONDS,
  cookieOptions: { secure: process.env.NODE_ENV === "production", sameSite: "lax" },
};

async function getPendingSession() {
  return getIronSession<PendingData>(await cookies(), options);
}

/** Remembers who passed the password step while they enter their second factor. */
export async function setPendingTwoFactor(userId: string, next: string): Promise<void> {
  const session = await getPendingSession();
  session.userId = userId;
  session.next = next;
  await session.save();
}

export async function getPendingTwoFactor(): Promise<{ userId: string; next: string } | null> {
  const { userId, next } = await getPendingSession();
  return userId ? { userId, next: next ?? "/" } : null;
}

export async function clearPendingTwoFactor(): Promise<void> {
  (await getPendingSession()).destroy();
}
