import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/ui/Button";
import { BackArrowIcon } from "@/app/_shared/ui/icons";
import { pageTitle } from "@/i18n/metadata";
import { getChief, listAllianceKinds, listMainChiefs } from "@/lib/chiefs/queries";
import { ChiefForm, type ChiefFormValues } from "../../ChiefForm";
import { RemoveChiefDialog } from "../../RemoveChiefDialog";

export async function generateMetadata() {
  return { title: await pageTitle("editChief") };
}

export default async function EditChiefPage({ params }: { params: Promise<{ id: string }> }) {
  const [t, { id }] = await Promise.all([getTranslations("chiefs.pages"), params]);
  const chief = await getChief(id);
  if (!chief) notFound();

  const [mains, allianceKinds] = await Promise.all([listMainChiefs(chief.id), listAllianceKinds()]);
  const initial: ChiefFormValues = {
    name: chief.name,
    gameId: chief.gameId,
    rLevel: chief.rLevel,
    furnaceLevel: String(chief.furnaceLevel),
    power: String(chief.power),
    region: chief.region,
    alliance: chief.alliance,
    accountType: chief.accountType,
    mainChiefId: chief.mainChiefId ?? "",
    status: chief.status,
  };

  return (
    <>
      <PageHeader title={t("editTitle")} description={t("formDescription")} />
      <TextLink
        href={`/chiefs/${chief.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm"
      >
        <BackArrowIcon className="size-4" /> {chief.name}
      </TextLink>
      <ChiefForm
        mode="edit"
        chiefId={chief.id}
        initial={initial}
        mains={mains}
        hasFarmAlliance={allianceKinds.includes("farm")}
        farmAccounts={chief.farmAccounts}
        removeSlot={
          <RemoveChiefDialog
            chiefId={chief.id}
            name={chief.name}
            farmNames={chief.farmAccounts.map((farm) => farm.name)}
          />
        }
      />
    </>
  );
}
