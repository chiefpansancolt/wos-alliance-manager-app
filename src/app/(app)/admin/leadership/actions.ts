"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import type { FormState } from "@/app/_shared/forms/formState";
import { localeOf } from "@/i18n/locales";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { encrypt } from "@/lib/crypto";
import { EXPIRY_DAY_OPTIONS, expiryDate } from "@/lib/invites/expiry";
import { findRankHolder } from "@/lib/invites/queries";
import { createInviteSchema } from "@/lib/invites/schemas";
import { generateToken } from "@/lib/auth/token";
import { inviteUrl } from "@/lib/invites/token";
import { resetUrl } from "@/lib/auth/passwordReset";
import { RESET_LINK_HOURS } from "@/lib/auth/resetLinkHours";
import { sendInviteEmail, sendPasswordResetEmail } from "@/lib/mailer";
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
  const [t, n, v] = await Promise.all([
    getTranslations("leadership.errors"),
    getTranslations("leadership.notices"),
    getTranslations("validation"),
  ]);

  const parsed = createInviteSchema(v).safeParse({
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
    return fail("manages", t("unknownAlliance"));
  }

  const sendsEmail = formData.get("intent") === "email";
  if (sendsEmail && invite.email === null) return fail("email", v("invalidEmail"));
  if (invite.email !== null) {
    if (await prisma.user.findUnique({ where: { email: invite.email } })) {
      return fail("email", t("emailHasAccount"));
    }
    const existing = await prisma.invite.findUnique({ where: { email: invite.email } });
    if (existing && existing.expiresAt > new Date()) {
      return fail("email", t("pendingInvite"));
    }
  }

  if (invite.rank === "R5") {
    const holder = await findRankHolder();
    if (holder) return fail("rank", t("onlyOneR5", { holder }));
  }

  const site = await prisma.site.findUnique({ where: { id: "site" } });
  if (!site) return { error: t("siteNotSetUp") };

  const { token, hash } = generateToken();
  const expiresAt = expiryDate(invite.expiryDays);
  const staleInvites =
    invite.email === null ? [] : [prisma.invite.deleteMany({ where: { email: invite.email } })];
  await prisma.$transaction([
    ...staleInvites,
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
  if (!sendsEmail || invite.email === null) {
    return { link, notice: { kind: "success", text: n("inviteCreated") } };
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
    ? { link, notice: { kind: "success", text: n("inviteSent", { email: invite.email }) } }
    : {
        link,
        notice: {
          kind: "warning",
          text: n("emailFailedShare", { error: sent.error }),
        },
      };
}

export async function revokeEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireSiteAdmin();
  const t = await getTranslations("leadership.errors");
  const id = uuid.safeParse(formData.get("id"));
  if (!id.success) return {};

  if (formData.get("kind") === "invite") {
    await prisma.invite.deleteMany({ where: { id: id.data } });
  } else {
    if (id.data === admin.id) return { error: t("cannotRemoveSelf") };
    const target = await prisma.user.findUnique({ where: { id: id.data } });
    if (target?.isSiteAdmin) {
      const admins = await prisma.user.count({ where: { isSiteAdmin: true } });
      if (admins <= 1) return { error: t("needOneAdmin") };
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

/** Emails a leader a one-time link to set a new password. The admin never sees the link. */
export async function sendPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireSiteAdmin();
  const t = await getTranslations("leadership.errors");
  const id = uuid.safeParse(formData.get("id"));
  const user = id.success ? await prisma.user.findUnique({ where: { id: id.data } }) : null;
  if (!user) return { error: t("leaderGone") };
  if (user.id === admin.id) {
    return { error: t("resetSelf") };
  }

  const site = await prisma.site.findUnique({ where: { id: "site" } });
  if (!site) return { error: t("siteNotSetUp") };

  const { token, hash } = generateToken();
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hash,
      expiresAt: new Date(Date.now() + RESET_LINK_HOURS * 60 * 60 * 1000),
    },
  });

  const sent = await sendPasswordResetEmail({
    to: user.email,
    displayName: user.displayName,
    locale: localeOf(user.language),
    link: resetUrl(site.publicUrl, token),
    validForHours: RESET_LINK_HOURS,
    requestedBy: admin.displayName,
  });
  if (!sent.ok) {
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
    return { error: t("resetEmailFailed", { error: sent.error }) };
  }
  return { saved: true };
}
