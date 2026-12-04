import { prisma } from "@/lib/prisma";
import { FinishForm } from "../FinishForm";
import { SetupFrame } from "../SetupFrame";
import { requireAdminSetupStep } from "../guard";

export const dynamic = "force-dynamic";

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 rounded-md border border-line px-4 py-2.5">
      <span>{label}</span>
      <strong className="text-right">{value}</strong>
    </div>
  );
}

export default async function SetupFinishPage() {
  const { user } = await requireAdminSetupStep("finish");
  const [alliances, smtp] = await Promise.all([
    prisma.alliance.findMany({ orderBy: { kind: "asc" } }),
    prisma.smtpSettings.findUnique({ where: { id: "smtp" } }),
  ]);
  const allianceSummary = alliances.some((a) => a.kind === "farm") ? "Main + Farm" : "Main only";

  return (
    <SetupFrame
      active="finish"
      title="Review and finish"
      description="You can change everything here later from settings."
    >
      <FinishForm>
        <div className="flex flex-col gap-2">
          <SummaryRow label="Database" value="Connected" />
          <SummaryRow label={`Site admin (${user.rank})`} value={user.username} />
          <SummaryRow label="Alliances" value={allianceSummary} />
          <SummaryRow label="Email" value={smtp ? "Configured" : "Skipped for now"} />
        </div>
        <p className="text-sm text-muted">Next: add your chiefs, then invite other leadership.</p>
      </FinishForm>
    </SetupFrame>
  );
}
