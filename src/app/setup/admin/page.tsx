import { getTranslations } from "next-intl/server";
import { SetupFrame } from "../SetupFrame";
import { AdminForm } from "../AdminForm";
import { requireSetupStep } from "../guard";

export const dynamic = "force-dynamic";

export default async function SetupAdminPage() {
  const t = await getTranslations("setup.admin");
  const { user } = await requireSetupStep("admin");
  const initial = user?.isSiteAdmin
    ? {
        username: user.username,
        displayName: user.displayName,
        email: user.email,
        rank: user.rank,
      }
    : null;

  return (
    <SetupFrame active="admin" title={t("title")} description={t("description")}>
      <AdminForm initial={initial} />
    </SetupFrame>
  );
}
