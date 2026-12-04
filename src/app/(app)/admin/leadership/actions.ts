"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { encrypt } from "@/lib/crypto";
import { EXPIRY_DAY_OPTIONS, expiryDate } from "@/lib/invites/expiry";
import { findRankHolder } from "@/lib/invites/queries";
import { inviteSchema } from "@/lib/invites/schemas";
import { generateInviteToken, inviteUrl } from "@/lib/invites/token";
import { sendInviteEmail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

export interface InviteState extends FormState {
  link?: string;
  notice?: { kind: "success" | "warning"; text: string };
}

const uuid = z.uuid();

function formValues(formData: FormData): Record<string, string> {
  return {
    email: String(formData.get("email") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
    rank: String(formData.get("rank") ?? ""),
    expiryDays: String(formData.get("expiryDays") ?? ""),
    isSiteAdmin: formData.get("isSiteAdmin") === "on" ? "on" : "",
    manages: formData.getAll("manages").map(String).join(","),
  };
}

export async function createInvite(_prev: InviteState, formData: FormData): Promise<InviteState> {
  const admin = await requireSiteAdmin();

  const parsed = inviteSchema.safeParse({
    email: formData.get("email") ?? "",
    displayName: formData.get("displayName") ?? "",
    rank: formData.get("rank") ?? "",
    isSiteAdmin: formData.get("isSiteAdmin") === "on",
    manages: formData.getAll("manages"),
    expiryDays: formData.get("expiryDays") ?? "",
  });
  if (!parsed.success) {
    return { fieldErrors: firstFieldErrors(parsed.error), values: formValues(formData) };
  }
  const invite = parsed.data;
  const fail = (field: string, message: string): InviteState => ({
    fieldErrors: { [field]: message },
    values: formValues(formData),
  });

  const alliances = await prisma.alliance.findMany({ select: { kind: true } });
  const known = new Set(alliances.map((alliance) => alliance.kind));
  if (invite.manages.some((kind) => !known.has(kind))) {
    return fail("manages", "Choose from the alliances that are set up");
  }

  if (await prisma.user.findUnique({ where: { email: invite.email } })) {
    return fail("email", "Someone with this email already has an account");
  }
  const existing = await prisma.invite.findUnique({ where: { email: invite.email } });
  if (existing && existing.expiresAt > new Date()) {
    return fail(
      "email",
      "This email already has a pending invite. Revoke it first to send a new one",
    );
  }

  if (invite.rank === "R5") {
    const holder = await findRankHolder();
    if (holder) return fail("rank", `Only one R5 is allowed, and ${holder} holds it`);
  }

  const site = await prisma.site.findUnique({ where: { id: "site" } });
  if (!site) return { error: "The site is not set up yet." };

  const { token, hash } = generateInviteToken();
  const expiresAt = expiryDate(invite.expiryDays);
  await prisma.$transaction([
    prisma.invite.deleteMany({ where: { email: invite.email } }),
    prisma.invite.create({
      data: {
        email: invite.email,
        displayName: invite.displayName,
        rank: invite.rank,
        isSiteAdmin: invite.isSiteAdmin,
        manages: invite.manages,
        tokenHash: hash,
        tokenEncrypted: encrypt(token),
        expiresAt,
        createdById: admin.id,
      },
    }),
  ]);
  revalidatePath("/admin/leadership");

  const link = inviteUrl(site.publicUrl, token);
  if (formData.get("intent") !== "email") {
    return { link, notice: { kind: "success", text: "Invite link created." } };
  }

  const sent = await sendInviteEmail({
    to: invite.email,
    displayName: invite.displayName,
    rank: invite.rank,
    link,
    expiresOn: `${expiresAt.toISOString().slice(0, 10)} UTC`,
    invitedBy: admin.displayName,
  });
  return sent.ok
    ? { link, notice: { kind: "success", text: `Invite sent to ${invite.email}.` } }
    : {
        link,
        notice: {
          kind: "warning",
          text: `The email could not be sent (${sent.error}). Share the link yourself.`,
        },
      };
}

export async function revokeEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireSiteAdmin();
  const id = uuid.safeParse(formData.get("id"));
  if (!id.success) return {};

  if (formData.get("kind") === "invite") {
    await prisma.invite.deleteMany({ where: { id: id.data } });
  } else {
    if (id.data === admin.id) return { error: "You cannot remove your own access." };
    const target = await prisma.user.findUnique({ where: { id: id.data } });
    if (target?.isSiteAdmin) {
      const admins = await prisma.user.count({ where: { isSiteAdmin: true } });
      if (admins <= 1) return { error: "There must be at least one site admin." };
    }
    await prisma.user.deleteMany({ where: { id: id.data } });
  }
  revalidatePath("/admin/leadership");
  return {};
}

export async function saveInviteExpiry(days: number): Promise<void> {
  await requireSiteAdmin();
  if (!(EXPIRY_DAY_OPTIONS as readonly number[]).includes(days)) return;
  await prisma.site.update({ where: { id: "site" }, data: { inviteExpiryDays: days } });
  revalidatePath("/admin/leadership");
}
