const MIN_LENGTH = 3;
const MAX_LENGTH = 32;

/** Builds a sign-in username from an email's local part. Adds a number when the name is taken. */
export function usernameFromEmail(email: string, taken: ReadonlySet<string>): string {
  const local = email.split("@")[0] ?? "";
  let base = local.toLowerCase().replace(/[^a-z0-9._-]/g, "");
  if (base.length < MIN_LENGTH) base = `${base}user`.slice(0, MAX_LENGTH);
  base = base.slice(0, MAX_LENGTH - 4);

  if (!taken.has(base)) return base;
  for (let suffix = 2; ; suffix++) {
    const candidate = `${base}${suffix}`;
    if (!taken.has(candidate)) return candidate;
  }
}
