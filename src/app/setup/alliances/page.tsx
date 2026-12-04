import { prisma } from "@/lib/prisma";
import type { Alliance } from "@/generated/prisma/client";
import type { AllianceDefaults } from "@/app/_shared/forms/AllianceFields";
import { AlliancesForm } from "../AlliancesForm";
import { SetupFrame } from "../SetupFrame";
import { requireAdminSetupStep } from "../guard";

export const dynamic = "force-dynamic";

function toDefaults(alliance: Alliance | undefined): AllianceDefaults | undefined {
  return (
    alliance && {
      name: alliance.name,
      tag: alliance.tag,
      serverNumber: String(alliance.serverNumber),
    }
  );
}

export default async function SetupAlliancesPage() {
  await requireAdminSetupStep("alliances");
  const alliances = await prisma.alliance.findMany();

  return (
    <SetupFrame
      active="alliances"
      title="Set up your alliances"
      description="Track up to two alliances together, usually a main and a farm alliance."
    >
      <AlliancesForm
        main={toDefaults(alliances.find((a) => a.kind === "main"))}
        farm={toDefaults(alliances.find((a) => a.kind === "farm"))}
      />
    </SetupFrame>
  );
}
