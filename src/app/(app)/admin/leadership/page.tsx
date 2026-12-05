import { pageTitle } from "@/i18n/metadata";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { findRankHolder, listLeadership } from "@/lib/invites/queries";
import { prisma } from "@/lib/prisma";
import { LeadershipView } from "./LeadershipView";

export async function generateMetadata() {
  return { title: await pageTitle("leadership") };
}

export default async function LeadershipAccessPage() {
  const admin = await requireSiteAdmin();
  const [rows, alliances, site, smtp, rankHolder] = await Promise.all([
    listLeadership(admin.id),
    prisma.alliance.findMany({ orderBy: { kind: "asc" } }),
    prisma.site.findUnique({ where: { id: "site" } }),
    prisma.smtpSettings.findUnique({ where: { id: "smtp" } }),
    findRankHolder(),
  ]);

  return (
    <LeadershipView
      rows={rows}
      options={{
        alliances: alliances.map((alliance) => ({ kind: alliance.kind, name: alliance.name })),
        defaultExpiryDays: site?.inviteExpiryDays ?? 7,
        rankHolder,
        emailReady: smtp !== null,
      }}
    />
  );
}
