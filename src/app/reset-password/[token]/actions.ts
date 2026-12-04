"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/app/_shared/forms/formState";
import { resetPasswordSchema } from "@/lib/account/schemas";
import { hashPassword } from "@/lib/auth/password";
import { findValidReset } from "@/lib/auth/passwordReset";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

const INVALID_LINK = "This reset link is no longer valid. Ask the site admin to send a new one.";

class LinkRejected extends Error {}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: firstFieldErrors(parsed.error) };

  const reset = await findValidReset(token);
  if (!reset) return { error: INVALID_LINK };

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
    if (err instanceof LinkRejected) return { error: INVALID_LINK };
    throw err;
  }

  redirect("/login?reset=1");
}
