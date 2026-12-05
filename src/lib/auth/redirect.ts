const FALLBACK = "/";
const PLACEHOLDER_ORIGIN = "http://same-site.invalid";

/** Tabs and line breaks are dropped by browsers inside a URL, so "/<tab>/host" can turn into "//host". */
const UNSAFE_CHARACTERS = /[\u0000-\u001f\u007f\\]/;

/** Returns the path when it is a same-site page, so a sign-in link cannot send people to another site. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || UNSAFE_CHARACTERS.test(value)) return FALLBACK;
  if (new URL(value, PLACEHOLDER_ORIGIN).origin !== PLACEHOLDER_ORIGIN) return FALLBACK;
  if (value === "/login" || value.startsWith("/login?")) return FALLBACK;
  return value;
}
