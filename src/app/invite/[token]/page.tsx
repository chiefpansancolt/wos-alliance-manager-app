import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { findValidInvite } from "@/lib/invites/queries";
import { prisma } from "@/lib/prisma";
import { SignupForm } from "./SignupForm";

export const metadata = { title: "Join the leadership team | Alliance Tracker" };

function listAlliances(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await findValidInvite(token);

  if (!invite) {
    return (
      <AuthShell maxWidth={440}>
        <Panel className="flex flex-col gap-2 p-5 sm:p-6">
          <h1 className="text-[26px] leading-tight font-semibold">
            This link is invalid or has expired
          </h1>
          <p className="text-muted">Ask the alliance leader for a new invite link.</p>
        </Panel>
      </AuthShell>
    );
  }

  const alliances = await prisma.alliance.findMany({
    where: { kind: { in: invite.manages } },
    orderBy: { kind: "asc" },
  });
  const names = alliances.map((alliance) => alliance.name);

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold">Join the leadership team</h1>
          <p className="mt-1 text-muted">
            You were invited as <strong className="text-fg">{invite.rank}</strong>
            {names.length > 0 && (
              <>
                {" "}
                with access to the <strong className="text-fg">{listAlliances(names)}</strong>{" "}
                {names.length === 1 ? "alliance" : "alliances"}
              </>
            )}
            . Rank and access are set by your invite.
          </p>
        </div>
        <SignupForm token={token} email={invite.email} displayName={invite.displayName} />
      </Panel>
    </AuthShell>
  );
}
