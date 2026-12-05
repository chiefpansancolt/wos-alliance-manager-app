import "server-only";
import { decrypt } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { describeExpiry, type ExpiryInfo } from "./expiry";
import { hashToken } from "@/lib/auth/token";
import { inviteUrl } from "./token";

interface LeadershipRowBase {
  key: string;
  id: string;
  name: string;
  rank: "R5" | "R4";
  isSiteAdmin: boolean;
  manages: ("main" | "farm")[];
  expires: ExpiryInfo | null;
  status: "active" | "pending" | "expired";
  link: string | null;
  isSelf: boolean;
}

export interface UserRow extends LeadershipRowBase {
  kind: "user";
  email: string;
}

/** A link-only invite has no email until the invitee enters one. */
interface InviteRow extends LeadershipRowBase {
  kind: "invite";
  email: string | null;
}

export type LeadershipRow = UserRow | InviteRow;

/** Every leader with an account, then every invite that has not been used. */
export async function listLeadership(selfId: string): Promise<LeadershipRow[]> {
  const now = new Date();
  const [users, invites, alliances, site] = await Promise.all([
    prisma.user.findMany({ orderBy: { displayName: "asc" } }),
    prisma.invite.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.alliance.findMany({ select: { kind: true } }),
    prisma.site.findUnique({ where: { id: "site" } }),
  ]);
  const allKinds = alliances.map((alliance) => alliance.kind);

  const userRows: UserRow[] = users
    .map((user) => ({
      key: `user-${user.id}`,
      kind: "user" as const,
      id: user.id,
      name: user.displayName,
      email: user.email,
      rank: user.rank,
      isSiteAdmin: user.isSiteAdmin,
      manages: user.isSiteAdmin ? allKinds : user.manages,
      expires: null,
      status: "active" as const,
      link: null,
      isSelf: user.id === selfId,
    }))
    .sort((a, b) => (a.rank === b.rank ? 0 : a.rank === "R5" ? -1 : 1));

  const inviteRows: InviteRow[] = invites.map((invite) => {
    const expired = invite.expiresAt <= now;
    return {
      key: `invite-${invite.id}`,
      kind: "invite",
      id: invite.id,
      name: invite.displayName,
      email: invite.email,
      rank: invite.rank,
      isSiteAdmin: invite.isSiteAdmin,
      manages: invite.manages,
      expires: describeExpiry(invite.expiresAt, now),
      status: expired ? "expired" : "pending",
      link: expired || !site ? null : inviteUrl(site.publicUrl, decrypt(invite.tokenEncrypted)),
      isSelf: false,
    };
  });

  const byStatus = (a: LeadershipRow, b: LeadershipRow) =>
    Number(a.status === "expired") - Number(b.status === "expired");
  return [...userRows, ...inviteRows.sort(byStatus)];
}

/** Who holds the single R5 seat: the R5 user, or an R5 invite that can still be used. */
export async function findRankHolder(): Promise<string | null> {
  const user = await prisma.user.findFirst({ where: { rank: "R5" } });
  if (user) return user.displayName;
  const invite = await prisma.invite.findFirst({
    where: { rank: "R5", expiresAt: { gt: new Date() } },
  });
  return invite ? invite.displayName : null;
}

/** The invite for this token, only when it has not expired. */
export async function findValidInvite(token: string) {
  return prisma.invite.findFirst({
    where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
  });
}
