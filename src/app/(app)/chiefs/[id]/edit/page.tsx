import { notFound } from "next/navigation";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/Links";
import { getChief, listAllianceKinds, listMainChiefs } from "@/lib/chiefs/queries";
import { ChiefForm, type ChiefFormValues } from "../../ChiefForm";
import { RemoveChiefDialog } from "../../RemoveChiefDialog";

export const metadata = { title: "Edit chief | Alliance Tracker" };

export default async function EditChiefPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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
      <PageHeader
        title="Edit chief"
        description="Alliance and account type are separate: a farm account can sit in either alliance."
      />
      <TextLink href={`/chiefs/${chief.id}`} sx={{ display: "inline-block", mb: 2, fontSize: 14 }}>
        &larr; {chief.name}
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
