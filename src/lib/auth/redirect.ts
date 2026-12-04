/** Returns the path when it is a same-site page, so a sign-in link cannot send people to another site. */
export function safeNextPath(value: string | null | undefined): string {
  const fallback = "/";
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  if (value === "/login" || value.startsWith("/login?")) return fallback;
  return value;
}
