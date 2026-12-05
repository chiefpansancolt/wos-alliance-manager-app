import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/ui/Button";
import { BackArrowIcon } from "@/app/_shared/ui/icons";
import { pageTitle } from "@/i18n/metadata";
import { DEFAULT_TIME_ZONE } from "@/lib/timeZones";
import { getChief, listAllianceKinds, listMainChiefs } from "@/lib/chiefs/queries";
import { getViewing } from "@/lib/viewing";
import { ChiefForm, type ChiefFormValues } from "../ChiefForm";

export async function generateMetadata() {
  return { title: await pageTitle("addChief") };
}

export default async function NewChiefPage({
  searchParams,
}: {
  searchParams: Promise<{ main?: string }>;
}) {
  const [t, { main }] = await Promise.all([getTranslations("chiefs.pages"), searchParams]);
  const [mains, allianceKinds] = await Promise.all([listMainChiefs(), listAllianceKinds()]);
  const hasFarmAlliance = allianceKinds.includes("farm");
  const viewing = await getViewing(hasFarmAlliance);

  const linkedMain = main && z.uuid().safeParse(main).success ? await getChief(main) : null;
  if (main && (!linkedMain || linkedMain.accountType !== "main")) notFound();

  const initial: ChiefFormValues = {
    name: "",
    gameId: "",
    rLevel: "R1",
    furnaceLevel: "30",
    power: "",
    region: DEFAULT_TIME_ZONE,
    alliance: linkedMain?.alliance ?? (viewing === "farm" ? "farm" : "main"),
    accountType: linkedMain ? "farm" : "main",
    mainChiefId: linkedMain?.id ?? "",
    status: "active",
  };

  return (
    <>
      <PageHeader title={t("addTitle")} description={t("formDescription")} />
      <TextLink href="/chiefs" className="mb-4 inline-flex items-center gap-1.5 text-sm">
        <BackArrowIcon className="size-4" /> {t("backToChiefs")}
      </TextLink>
      <ChiefForm mode="create" initial={initial} mains={mains} hasFarmAlliance={hasFarmAlliance} />
    </>
  );
}
