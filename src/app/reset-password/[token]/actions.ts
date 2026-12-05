"use server";

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { FormState } from "@/app/_shared/forms/formState";
import { createResetPasswordSchema } from "@/lib/account/schemas";
import { hashPassword } from "@/lib/auth/password";
import { findValidReset } from "@/lib/auth/passwordReset";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

class LinkRejected extends Error {}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const [t, v] = await Promise.all([getTranslations("reset"), getTranslations("validation")]);
  const parsed = createResetPasswordSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: firstFieldErrors(parsed.error) };

  const reset = await findValidReset(token);
  if (!reset) return { error: t("invalidLink") };

  const passwordHash = await hashPassword(parsed.data.newPassword);
  try {
    await prisma.$transaction(async (tx) => {
      // Deleting the link first claims it, so it cannot be used twice at once.
      const claimed = await tx.passwordResetToken.deleteMany({
        where: { id: reset.id, expiresAt: { gt: new Date() } },
      });
      if (claimed.count === 0) throw new LinkRejected();

      await tx.user.update({ where: { id: reset.userId }, data: { passwordHash } });
      // Anyone signed in with the old password has to sign in again.
      await tx.userSession.updateMany({ where: { userId: reset.userId }, data: { revoked: true } });
    });
  } catch (err) {
    if (err instanceof LinkRejected) return { error: t("invalidLink") };
    throw err;
  }

  redirect("/login?reset=1");
}
