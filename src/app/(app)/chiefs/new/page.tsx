import { notFound } from "next/navigation";
import { z } from "zod";
import { PageHeader } from "@/app/_shared/PageHeader";
import { TextLink } from "@/app/_shared/Links";
import { getChief, listAllianceKinds, listMainChiefs } from "@/lib/chiefs/queries";
import { getViewing } from "@/lib/viewing";
import { ChiefForm, type ChiefFormValues } from "../ChiefForm";

export const metadata = { title: "Add chief | Alliance Tracker" };

export default async function NewChiefPage({
  searchParams,
}: {
  searchParams: Promise<{ main?: string }>;
}) {
  const { main } = await searchParams;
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
    region: "na_east",
    alliance: linkedMain?.alliance ?? (viewing === "farm" ? "farm" : "main"),
    accountType: linkedMain ? "farm" : "main",
    mainChiefId: linkedMain?.id ?? "",
    status: "active",
  };

  return (
    <>
      <PageHeader
        title="Add chief"
        description="Alliance and account type are separate: a farm account can sit in either alliance."
      />
      <TextLink href="/chiefs" sx={{ display: "inline-block", mb: 2, fontSize: 14 }}>
        &larr; Chiefs
      </TextLink>
      <ChiefForm mode="create" initial={initial} mains={mains} hasFarmAlliance={hasFarmAlliance} />
    </>
  );
}
