"use server";

import { revalidatePath } from "next/cache";
import QRCode from "qrcode";
import type { FormState } from "@/app/_shared/forms/formState";
import {
  passwordChangeSchema,
  preferencesSchema,
  profileSchema,
  twoFactorCodeSchema,
} from "@/lib/account/schemas";
import { confirmPassword } from "@/lib/auth/confirmPassword";
import { requireUser } from "@/lib/auth/guards";
import { hashPassword } from "@/lib/auth/password";
import { generateRecoveryCodes } from "@/lib/auth/recoveryCodes";
import { getCurrentSessionId } from "@/lib/auth/session";
import { createTotpSecret, totpKeyUri, verifyTotpToken } from "@/lib/auth/totp";
import { decrypt, encrypt } from "@/lib/crypto";
import { writePreferencesCookie } from "@/lib/preferencesServer";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

export interface TwoFactorState extends FormState {
  recoveryCodes?: string[];
}

export interface TwoFactorSetup {
  secret?: string;
  qrDataUrl?: string;
  error?: string;
}

const LOCKED = "Too many wrong passwords. Try again in 15 minutes.";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  const values = {
    username: String(formData.get("username") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  if (!parsed.success) return { fieldErrors: firstFieldErrors(parsed.error), values };

  const { username, displayName, email } = parsed.data;
  const clash = await prisma.user.findFirst({
    where: { id: { not: user.id }, OR: [{ username }, { email }] },
  });
  if (clash) {
    const field = clash.username === username ? "username" : "email";
    return {
      fieldErrors: {
        [field]: `This ${field === "username" ? "username" : "email"} is already in use`,
      },
      values,
    };
  }

  await prisma.user.update({ where: { id: user.id }, data: { username, displayName, email } });
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = passwordChangeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: firstFieldErrors(parsed.error) };

  const check = await confirmPassword(user, parsed.data.currentPassword);
  if (check === "locked") return { error: LOCKED };
  if (check === "wrong")
    return { fieldErrors: { currentPassword: "Current password is incorrect" } };

  const sessionId = await getCurrentSessionId();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(parsed.data.newPassword) },
    }),
    // Every other device has to sign in again with the new password.
    prisma.userSession.updateMany({
      where: { userId: user.id, ...(sessionId && { id: { not: sessionId } }) },
      data: { revoked: true },
    }),
  ]);
  return { saved: true };
}

export async function savePreferences(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = preferencesSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: firstFieldErrors(parsed.error) };

  const { language, theme, dateFormat, numberFormat } = parsed.data;
  await prisma.user.update({
    where: { id: user.id },
    data: { language, theme, dateFormat, numberFormat },
  });
  await writePreferencesCookie({ theme, dateFormat, numberFormat });
  revalidatePath("/", "layout");
  return { saved: true };
}

/** Starts two-factor setup: makes a new secret and a QR code for it. Nothing is on until a code is verified. */
export async function beginTwoFactor(): Promise<TwoFactorSetup> {
  const user = await requireUser();
  if (user.twoFactorEnabled) return { error: "Two-factor authentication is already on." };

  const secret = createTotpSecret();
  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorSecretEncrypted: encrypt(secret), twoFactorLastStep: null },
  });
  const qrDataUrl = await QRCode.toDataURL(totpKeyUri(secret, user.email), {
    margin: 1,
    width: 200,
  });
  return { secret, qrDataUrl };
}

async function replaceRecoveryCodes(userId: string): Promise<string[]> {
  const { codes, hashes } = generateRecoveryCodes();
  await prisma.$transaction([
    prisma.recoveryCode.deleteMany({ where: { userId } }),
    prisma.recoveryCode.createMany({ data: hashes.map((codeHash) => ({ userId, codeHash })) }),
  ]);
  return codes;
}

export async function confirmTwoFactor(
  _prev: TwoFactorState,
  formData: FormData,
): Promise<TwoFactorState> {
  const user = await requireUser();
  const code = twoFactorCodeSchema.safeParse(formData.get("code") ?? "");
  if (!code.success) return { fieldErrors: { code: code.error.issues[0].message } };
  if (!user.twoFactorSecretEncrypted || user.twoFactorEnabled) {
    return { error: "Start the setup again." };
  }

  const step = await verifyTotpToken(decrypt(user.twoFactorSecretEncrypted), code.data, null);
  if (step === null)
    return { fieldErrors: { code: "That code is not right. Check the app and try again." } };

  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: true, twoFactorLastStep: step },
  });
  const recoveryCodes = await replaceRecoveryCodes(user.id);
  revalidatePath("/account");
  return { recoveryCodes };
}

export async function disableTwoFactor(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const check = await confirmPassword(user, String(formData.get("password") ?? ""));
  if (check === "locked") return { error: LOCKED };
  if (check === "wrong") return { fieldErrors: { password: "Password is incorrect" } };

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { twoFactorEnabled: false, twoFactorSecretEncrypted: null, twoFactorLastStep: null },
    }),
    prisma.recoveryCode.deleteMany({ where: { userId: user.id } }),
  ]);
  revalidatePath("/account");
  return { saved: true };
}

export async function regenerateRecoveryCodes(
  _prev: TwoFactorState,
  formData: FormData,
): Promise<TwoFactorState> {
  const user = await requireUser();
  if (!user.twoFactorEnabled) return { error: "Two-factor authentication is not on." };

  const check = await confirmPassword(user, String(formData.get("password") ?? ""));
  if (check === "locked") return { error: LOCKED };
  if (check === "wrong") return { fieldErrors: { password: "Password is incorrect" } };

  const recoveryCodes = await replaceRecoveryCodes(user.id);
  revalidatePath("/account");
  return { recoveryCodes };
}
