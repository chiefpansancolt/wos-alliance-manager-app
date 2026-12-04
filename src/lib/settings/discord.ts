const DISCORD_HOSTS = ["discord.gg", "discord.com", "www.discord.com", "discordapp.com"];
const MAX_LENGTH = 200;

type DiscordParse = { ok: true; url: string | null } | { ok: false; error: string };

/** An empty value clears the link. Anything else must be an https link on a Discord address. */
export function parseDiscordInvite(input: string): DiscordParse {
  const value = input.trim();
  if (value === "") return { ok: true, url: null };
  if (value.length > MAX_LENGTH) return { ok: false, error: "The link is too long" };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, error: "Enter a full link, such as https://discord.gg/yourcode" };
  }
  if (url.protocol !== "https:" || !DISCORD_HOSTS.includes(url.hostname)) {
    return { ok: false, error: "Use an https link from discord.gg or discord.com" };
  }
  return { ok: true, url: url.toString() };
}
