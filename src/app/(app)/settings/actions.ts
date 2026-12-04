"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { parseAlliancesForm, saveAlliances } from "@/lib/alliances";
import { checkLogo } from "@/lib/logo";
import { prisma } from "@/lib/prisma";
import { parseDiscordInvite } from "@/lib/settings/discord";

function echoValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

/** Layouts show the logo and alliance names, so a change has to refresh every page. */
function refreshEverywhere() {
  revalidatePath("/", "layout");
}

export async function saveAlliancesSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSiteAdmin();
  const parsed = parseAlliancesForm(formData);
  if (!parsed.ok) return { fieldErrors: parsed.fieldErrors, values: echoValues(formData) };

  const saved = await saveAlliances(parsed.main, parsed.farm);
  if (!saved.ok) return { error: saved.error, values: echoValues(formData) };

  refreshEverywhere();
  return { saved: true };
}

export async function uploadLogo(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSiteAdmin();
  const file = formData.get("logo");
  if (!(file instanceof File)) return { error: "Choose an image first." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const checked = checkLogo(bytes);
  if (!checked.ok) return { error: checked.error };

  await prisma.site.update({
    where: { id: "site" },
    data: { logo: bytes, logoType: checked.type, logoUpdatedAt: new Date() },
  });
  refreshEverywhere();
  return { saved: true };
}

export async function removeLogo(): Promise<void> {
  await requireSiteAdmin();
  await prisma.site.update({
    where: { id: "site" },
    data: { logo: null, logoType: null, logoUpdatedAt: null },
  });
  refreshEverywhere();
}

export async function saveDiscordLink(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSiteAdmin();
  const parsed = parseDiscordInvite(String(formData.get("discordInviteUrl") ?? ""));
  if (!parsed.ok) {
    return {
      fieldErrors: { discordInviteUrl: parsed.error },
      values: { discordInviteUrl: String(formData.get("discordInviteUrl") ?? "") },
    };
  }
  await prisma.site.update({ where: { id: "site" }, data: { discordInviteUrl: parsed.url } });
  revalidatePath("/settings");
  return { saved: true };
}
