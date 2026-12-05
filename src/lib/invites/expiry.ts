export const EXPIRY_DAY_OPTIONS = [3, 7, 30] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

export function expiryDate(days: number, now: Date = new Date()): Date {
  return new Date(now.getTime() + days * DAY_MS);
}

export type ExpiryInfo = { unit: "days" | "hours"; amount: number } | "expired";

/** Whole days left, or hours inside the last day. */
export function describeExpiry(expiresAt: Date, now: Date = new Date()): ExpiryInfo {
  const remaining = expiresAt.getTime() - now.getTime();
  if (remaining <= 0) return "expired";
  const days = Math.floor(remaining / DAY_MS);
  if (days >= 1) return { unit: "days", amount: days };
  return { unit: "hours", amount: Math.max(1, Math.floor(remaining / (60 * 60 * 1000))) };
}
