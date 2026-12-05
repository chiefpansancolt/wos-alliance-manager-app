import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { pageTitle } from "@/i18n/metadata";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getLogoVersion } from "@/lib/siteLogo";
import { AlliancesSection } from "./AlliancesSection";
import { DiscordSection } from "./DiscordSection";
import { LogoSection } from "./LogoSection";

export async function generateMetadata() {
  return { title: await pageTitle("settings") };
}

export default async function SettingsPage() {
  const [t, user] = await Promise.all([getTranslations("settings"), requireUser()]);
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
    <div className="flex flex-col gap-5">
      <PageHeader title={t("title")} description={t("description")} />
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
