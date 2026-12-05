import { getTranslations } from "next-intl/server";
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
  const t = await getTranslations("setup.finish");
  const { user } = await requireAdminSetupStep("finish");
  const [alliances, smtp] = await Promise.all([
    prisma.alliance.findMany({ orderBy: { kind: "asc" } }),
    prisma.smtpSettings.findUnique({ where: { id: "smtp" } }),
  ]);
  const allianceSummary = alliances.some((a) => a.kind === "farm")
    ? t("mainAndFarm")
    : t("mainOnly");

  return (
    <SetupFrame active="finish" title={t("title")} description={t("description")}>
      <FinishForm>
        <div className="flex flex-col gap-2">
          <SummaryRow label={t("database")} value={t("databaseValue")} />
          <SummaryRow label={t("admin", { rank: user.rank })} value={user.username} />
          <SummaryRow label={t("alliances")} value={allianceSummary} />
          <SummaryRow label={t("email")} value={smtp ? t("emailConfigured") : t("emailSkipped")} />
        </div>
        <p className="text-sm text-muted">{t("next")}</p>
      </FinishForm>
    </SetupFrame>
  );
}
