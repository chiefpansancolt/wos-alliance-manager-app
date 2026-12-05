"use server";

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { FormState } from "@/app/_shared/forms/formState";
import { prisma } from "@/lib/prisma";
import { clearFailedSignIns, isLockedOut, recordFailedSignIn } from "@/lib/auth/loginLimiter";
import { verifyAgainstMissingUser, verifyPassword } from "@/lib/auth/password";
import { safeNextPath } from "@/lib/auth/redirect";
import { createLoginSchema } from "@/lib/auth/schemas";
import { setPendingTwoFactor } from "@/lib/auth/pendingTwoFactor";
import { createSession, destroySession } from "@/lib/auth/session";

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const [t, v] = await Promise.all([getTranslations("auth"), getTranslations("validation")]);
  const parsed = createLoginSchema(v).safeParse(Object.fromEntries(formData));
  const next = safeNextPath(formData.get("next")?.toString());
  const echo = { identifier: formData.get("identifier")?.toString() ?? "" };

  if (!parsed.success) {
    return { error: t("invalidCredentials"), values: echo };
  }
  const { identifier, password } = parsed.data;

  if (await isLockedOut(identifier)) {
    return { error: t("lockedOut"), values: echo };
  }

  const user = await prisma.user.findFirst({
    where: { OR: [{ username: identifier }, { email: identifier }] },
  });
  const passwordMatches = user
    ? await verifyPassword(user.passwordHash, password)
    : await verifyAgainstMissingUser(password).then(() => false);

  if (!user || !passwordMatches) {
    await recordFailedSignIn(identifier);
    return { error: t("invalidCredentials"), values: echo };
  }

  await clearFailedSignIns(identifier);
  if (user.twoFactorEnabled) {
    await setPendingTwoFactor(user.id, next);
    redirect("/login/verify");
  }
  await createSession(user.id);
  redirect(next);
}

export async function signOut(): Promise<void> {
  await destroySession();
  redirect("/login");
}
