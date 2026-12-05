"use server";

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { FormState } from "@/app/_shared/forms/formState";
import { clearFailedSignIns, isLockedOut, recordFailedSignIn } from "@/lib/auth/loginLimiter";
import { clearPendingTwoFactor, getPendingTwoFactor } from "@/lib/auth/pendingTwoFactor";
import { hashRecoveryCode, looksLikeRecoveryCode } from "@/lib/auth/recoveryCodes";
import { safeNextPath } from "@/lib/auth/redirect";
import { createSession } from "@/lib/auth/session";
import { verifyTotpToken } from "@/lib/auth/totp";
import { decrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";

async function claimRecoveryCode(userId: string, code: string): Promise<boolean> {
  const claimed = await prisma.recoveryCode.updateMany({
    where: { userId, codeHash: hashRecoveryCode(code), usedAt: null },
    data: { usedAt: new Date() },
  });
  return claimed.count === 1;
}

async function claimAuthenticatorCode(
  user: { id: string; twoFactorSecretEncrypted: string | null; twoFactorLastStep: number | null },
  code: string,
): Promise<boolean> {
  if (!user.twoFactorSecretEncrypted) return false;
  const step = await verifyTotpToken(
    decrypt(user.twoFactorSecretEncrypted),
    code.replace(/\s/g, ""),
    user.twoFactorLastStep,
  );
  if (step === null) return false;

  // Only one request can move the stored step forward, so a code works once even if sent twice.
  const advanced = await prisma.user.updateMany({
    where: {
      id: user.id,
      OR: [{ twoFactorLastStep: null }, { twoFactorLastStep: { lt: step } }],
    },
    data: { twoFactorLastStep: step },
  });
  return advanced.count === 1;
}

export async function verifyTwoFactor(_prev: FormState, formData: FormData): Promise<FormState> {
  const pending = await getPendingTwoFactor();
  if (!pending) redirect("/login");
  const t = await getTranslations("auth");

  const limiterKey = `2fa:${pending.userId}`;
  if (await isLockedOut(limiterKey)) {
    return { error: t("lockedOut") };
  }

  const code = String(formData.get("code") ?? "").trim();
  const user = await prisma.user.findUnique({ where: { id: pending.userId } });
  if (!user || !user.twoFactorEnabled) redirect("/login");

  const valid =
    code !== "" &&
    (looksLikeRecoveryCode(code)
      ? await claimRecoveryCode(user.id, code)
      : await claimAuthenticatorCode(user, code));
  if (!valid) {
    await recordFailedSignIn(limiterKey);
    return { error: t("invalidCode") };
  }

  await clearFailedSignIns(limiterKey);
  await clearPendingTwoFactor();
  await createSession(user.id);
  redirect(safeNextPath(pending.next));
}
