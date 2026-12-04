import "server-only";
import { prisma } from "@/lib/prisma";
import { hashToken } from "./token";

export function resetUrl(publicUrl: string, token: string): string {
  return `${publicUrl}/reset-password/${token}`;
}

/** The reset link's owner, only while the link has not expired. */
export async function findValidReset(token: string) {
  return prisma.passwordResetToken.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
    include: { user: { select: { id: true, displayName: true } } },
  });
}
