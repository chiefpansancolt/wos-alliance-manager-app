export const EXPIRY_DAY_OPTIONS = [3, 7, 30] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

export function expiryDate(days: number, now: Date = new Date()): Date {
  return new Date(now.getTime() + days * DAY_MS);
}

/** "in 6 days", "in 5 hours", or "expired". */
export function describeExpiry(expiresAt: Date, now: Date = new Date()): string {
  const remaining = expiresAt.getTime() - now.getTime();
  if (remaining <= 0) return "expired";
  const days = Math.floor(remaining / DAY_MS);
  if (days >= 1) return `in ${days} day${days === 1 ? "" : "s"}`;
  const hours = Math.max(1, Math.floor(remaining / (60 * 60 * 1000)));
  return `in ${hours} hour${hours === 1 ? "" : "s"}`;
}
