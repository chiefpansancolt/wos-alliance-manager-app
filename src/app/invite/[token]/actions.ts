"use server";

import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import type { FormState } from "@/app/_shared/forms/formState";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { findValidInvite } from "@/lib/invites/queries";
import { createAcceptInviteSchema, createInviteeEmailSchema } from "@/lib/invites/schemas";
import { usernameFromEmail } from "@/lib/invites/username";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

class InviteRejected extends Error {}

export async function acceptInvite(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const [t, v] = await Promise.all([getTranslations("invite"), getTranslations("validation")]);
  const parsed = createAcceptInviteSchema(v).safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      fieldErrors: firstFieldErrors(parsed.error),
      values: { displayName: String(formData.get("displayName") ?? "") },
    };
  }

  const invite = await findValidInvite(token);
  if (!invite) return { error: t("invalidLink") };

  const chosenEmail =
    invite.email === null ? createInviteeEmailSchema(v).safeParse(formData.get("email")) : null;
  if (chosenEmail && !chosenEmail.success) {
    return {
      fieldErrors: { email: chosenEmail.error.issues[0].message },
      values: {
        displayName: parsed.data.displayName,
        email: String(formData.get("email") ?? ""),
      },
    };
  }
  const email = invite.email ?? chosenEmail?.data;
  if (!email) return { error: t("invalidLink") };

  const passwordHash = await hashPassword(parsed.data.password);
  const usernames = new Set(
    (await prisma.user.findMany({ select: { username: true } })).map((u) => u.username),
  );

  let userId: string;
  try {
    userId = await prisma.$transaction(async (tx) => {
      // Deleting the invite first claims it, so two people cannot both use one link.
      const claimed = await tx.invite.deleteMany({
        where: { id: invite.id, expiresAt: { gt: new Date() } },
      });
      if (claimed.count === 0) throw new InviteRejected(t("invalidLink"));

      if (await tx.user.findUnique({ where: { email } })) {
        throw new InviteRejected(t("accountExists"));
      }
      if (invite.rank === "R5" && (await tx.user.count({ where: { rank: "R5" } })) > 0) {
        throw new InviteRejected(t("r5Exists"));
      }

      const user = await tx.user.create({
        data: {
          username: usernameFromEmail(email, usernames),
          displayName: parsed.data.displayName,
          email,
          passwordHash,
          rank: invite.rank,
          isSiteAdmin: invite.isSiteAdmin,
          manages: invite.manages,
        },
      });
      return user.id;
    });
  } catch (err) {
    if (err instanceof InviteRejected) return { error: err.message };
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return { error: t("changed") };
    }
    throw err;
  }

  await createSession(userId);
  redirect("/");
}
