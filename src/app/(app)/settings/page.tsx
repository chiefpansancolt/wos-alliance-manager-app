import { PageHeader } from "@/app/_shared/PageHeader";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getLogoVersion } from "@/lib/siteLogo";
import { AlliancesSection } from "./AlliancesSection";
import { DiscordSection } from "./DiscordSection";
import { LogoSection } from "./LogoSection";

export const metadata = { title: "Alliances & settings | Alliance Tracker" };

export default async function SettingsPage() {
  const user = await requireUser();
  const [alliances, site, logoVersion] = await Promise.all([
    prisma.alliance.findMany(),
    prisma.site.findUnique({ where: { id: "site" } }),
    getLogoVersion(),
  ]);
  const defaultsFor = (kind: "main" | "farm") => {
    const alliance = alliances.find((a) => a.kind === kind);
    return (
      alliance && {
        name: alliance.name,
        tag: alliance.tag,
        serverNumber: String(alliance.serverNumber),
      }
    );
  };

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <PageHeader
        title="Alliances & settings"
        description="Track up to two alliances at once, usually a main and a farm alliance."
      />
      <LogoSection canEdit={user.isSiteAdmin} logoVersion={logoVersion} />
      <DiscordSection canEdit={user.isSiteAdmin} url={site?.discordInviteUrl ?? ""} />
      <AlliancesSection
        canEdit={user.isSiteAdmin}
        main={defaultsFor("main")}
        farm={defaultsFor("farm")}
      />
    </div>
  );
}
