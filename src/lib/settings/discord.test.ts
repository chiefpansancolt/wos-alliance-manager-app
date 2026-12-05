import { describe, expect, it } from "vitest";
import { englishValidation } from "@/i18n/testing";
import { parseDiscordInvite as parseDiscordInviteWith } from "./discord";

const parseDiscordInvite = (input: string) => parseDiscordInviteWith(input, englishValidation);

describe("parseDiscordInvite", () => {
  it("treats an empty value as clearing the link", () => {
    expect(parseDiscordInvite("   ")).toEqual({ ok: true, url: null });
  });

  it("accepts https links on Discord addresses", () => {
    expect(parseDiscordInvite("https://discord.gg/abc123")).toEqual({
      ok: true,
      url: "https://discord.gg/abc123",
    });
    expect(parseDiscordInvite("https://discord.com/invite/abc123").ok).toBe(true);
  });

  it("rejects other hosts, other schemes, and non-links", () => {
    expect(parseDiscordInvite("https://evil.example/discord.gg").ok).toBe(false);
    expect(parseDiscordInvite("http://discord.gg/abc").ok).toBe(false);
    expect(parseDiscordInvite("javascript:alert(1)").ok).toBe(false);
    expect(parseDiscordInvite("discord.gg/abc").ok).toBe(false);
    expect(parseDiscordInvite("https://discord.gg.evil.example/abc").ok).toBe(false);
  });
});
