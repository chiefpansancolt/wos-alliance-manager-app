import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDatabaseStatus, getSetupProgress } from "@/lib/setup/state";
import { DatabaseForm } from "./DatabaseForm";
import { SetupFrame } from "./SetupFrame";

export const dynamic = "force-dynamic";

export default async function SetupDatabasePage() {
  const status = await getDatabaseStatus();

  let publicUrl = process.env.APP_URL ?? "";
  if (status === "ready") {
    if ((await getSetupProgress()) === "complete") redirect("/");
    const site = await prisma.site.findUnique({ where: { id: "site" } });
    publicUrl = site?.publicUrl ?? publicUrl;
  }

  return (
    <SetupFrame
      active="database"
      title="Welcome. Let us set up your server."
      description="This runs once, before anyone has signed in. It takes a few minutes."
    >
      <DatabaseForm status={status} publicUrl={publicUrl} />
    </SetupFrame>
  );
}
