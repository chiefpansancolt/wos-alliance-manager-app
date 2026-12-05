import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { getDatabaseStatus, getSetupProgress } from "@/lib/setup/state";
import { DatabaseForm } from "./DatabaseForm";
import { SetupFrame } from "./SetupFrame";

export const dynamic = "force-dynamic";

export default async function SetupDatabasePage() {
  const [t, status] = await Promise.all([getTranslations("setup.database"), getDatabaseStatus()]);

  let publicUrl = process.env.APP_URL ?? "";
  if (status === "ready") {
    if ((await getSetupProgress()) === "complete") redirect("/");
    const site = await prisma.site.findUnique({ where: { id: "site" } });
    publicUrl = site?.publicUrl ?? publicUrl;
  }

  return (
    <SetupFrame active="database" title={t("title")} description={t("description")}>
      <DatabaseForm status={status} publicUrl={publicUrl} />
    </SetupFrame>
  );
}
