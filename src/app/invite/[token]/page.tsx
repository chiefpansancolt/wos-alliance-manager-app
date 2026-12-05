import { getLocale, getTranslations } from "next-intl/server";
import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { pageTitle } from "@/i18n/metadata";
import { findValidInvite } from "@/lib/invites/queries";
import { prisma } from "@/lib/prisma";
import { SignupForm } from "./SignupForm";

export async function generateMetadata() {
  return { title: await pageTitle("invite") };
}

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [t, locale, invite] = await Promise.all([
    getTranslations("invite"),
    getLocale(),
    findValidInvite(token),
  ]);

  if (!invite) {
    return (
      <AuthShell maxWidth={440}>
        <Panel className="flex flex-col gap-2 p-5 sm:p-6">
          <h1 className="text-[26px] leading-tight font-semibold">{t("linkInvalidTitle")}</h1>
          <p className="text-muted">{t("linkInvalidBody")}</p>
        </Panel>
      </AuthShell>
    );
  }

  const alliances = await prisma.alliance.findMany({
    where: { kind: { in: invite.manages } },
    orderBy: { kind: "asc" },
  });
  const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(
    alliances.map((alliance) => alliance.name),
  );
  const strong = (chunks: React.ReactNode) => <strong className="text-fg">{chunks}</strong>;

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold">{t("title")}</h1>
          <p className="mt-1 text-muted">
            {alliances.length > 0
              ? t.rich("introAccess", {
                  rank: invite.rank,
                  alliances: alliances.length,
                  names,
                  strong,
                })
              : t.rich("introRank", { rank: invite.rank, strong })}{" "}
            {t("introNote")}
          </p>
        </div>
        <SignupForm token={token} email={invite.email} displayName={invite.displayName} />
      </Panel>
    </AuthShell>
  );
}
