"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/app/_shared/forms/formState";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { findValidInvite } from "@/lib/invites/queries";
import { acceptInviteSchema } from "@/lib/invites/schemas";
import { usernameFromEmail } from "@/lib/invites/username";
import { prisma } from "@/lib/prisma";
import { firstFieldErrors } from "@/lib/setup/schemas";

const INVALID_LINK = "This invite link is no longer valid. Ask the alliance leader for a new one.";

class InviteRejected extends Error {}

export async function acceptInvite(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const parsed = acceptInviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return {
      fieldErrors: firstFieldErrors(parsed.error),
      values: { displayName: String(formData.get("displayName") ?? "") },
    };
  }

  const invite = await findValidInvite(token);
  if (!invite) return { error: INVALID_LINK };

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
      if (claimed.count === 0) throw new InviteRejected(INVALID_LINK);

      if (await tx.user.findUnique({ where: { email: invite.email } })) {
        throw new InviteRejected("An account with this email already exists.");
      }
      if (invite.rank === "R5" && (await tx.user.count({ where: { rank: "R5" } })) > 0) {
        throw new InviteRejected(
          "There is already an R5. Ask the alliance leader for a new invite.",
        );
      }

      const user = await tx.user.create({
        data: {
          username: usernameFromEmail(invite.email, usernames),
          displayName: parsed.data.displayName,
          email: invite.email,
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
      return { error: "Something changed while creating your account. Please try again." };
    }
    throw err;
  }

  await createSession(userId);
  redirect("/");
}
