import { getTranslations } from "next-intl/server";
import { AdminNotice } from "@/app/_shared/AdminNotice";
import { PageHeader } from "@/app/_shared/PageHeader";
import { pageTitle } from "@/i18n/metadata";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { EmailSettingsForm } from "./EmailSettingsForm";

export async function generateMetadata() {
  return { title: await pageTitle("email") };
}

export default async function EmailPage() {
  await requireSiteAdmin();
  const t = await getTranslations("email");
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t("title")} description={t("description")} />
      <AdminNotice />
      <EmailSettingsForm
        initial={
          saved && {
            host: saved.host,
            port: String(saved.port),
            username: saved.username ?? "",
            fromName: saved.fromName,
            fromAddress: saved.fromAddress,
            hasPassword: saved.passwordEncrypted !== null,
          }
        }
      />
    </div>
  );
}
