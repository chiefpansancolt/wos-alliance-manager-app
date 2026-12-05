import type { Validation } from "@/i18n/validation";

const DISCORD_HOSTS = ["discord.gg", "discord.com", "www.discord.com", "discordapp.com"];
const MAX_LENGTH = 200;

type DiscordParse = { ok: true; url: string | null } | { ok: false; error: string };

/** An empty value clears the link. Anything else must be an https link on a Discord address. */
export function parseDiscordInvite(input: string, v: Validation): DiscordParse {
  const value = input.trim();
  if (value === "") return { ok: true, url: null };
  if (value.length > MAX_LENGTH) return { ok: false, error: v("discordTooLong") };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: v("discordFullLink") };
  }
  if (url.protocol !== "https:" || !DISCORD_HOSTS.includes(url.hostname)) {
    return { ok: false, error: v("discordHost") };
  }
  return { ok: true, url: url.toString() };
}
