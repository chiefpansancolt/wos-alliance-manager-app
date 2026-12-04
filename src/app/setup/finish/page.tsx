import Box from "@mui/material/Box";
import { prisma } from "@/lib/prisma";
import { FinishForm } from "../FinishForm";
import { SetupFrame } from "../SetupFrame";
import { requireAdminSetupStep } from "../guard";

export const dynamic = "force-dynamic";

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        gap: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        px: 2,
        py: 1.25,
      }}
    >
      <span>{label}</span>
      <Box component="strong" sx={{ textAlign: "right" }}>
        {value}
      </Box>
    </Box>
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
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <SummaryRow label="Database" value="Connected" />
          <SummaryRow label={`Site admin (${user.rank})`} value={user.username} />
          <SummaryRow label="Alliances" value={allianceSummary} />
          <SummaryRow label="Email" value={smtp ? "Configured" : "Skipped for now"} />
        </Box>
        <Box component="p" sx={{ m: 0, color: "text.secondary", fontSize: 14 }}>
          Next: add your chiefs, then invite other leadership.
        </Box>
      </FinishForm>
    </SetupFrame>
  );
}
