import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { EmailForm } from "../EmailForm";
import { SetupFrame } from "../SetupFrame";
import { requireAdminSetupStep } from "../guard";

export const dynamic = "force-dynamic";

export default async function SetupEmailPage() {
  const t = await getTranslations("setup.email");
  await requireAdminSetupStep("email");
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });

  return (
    <SetupFrame active="email" title={t("title")} description={t("description")}>
      <EmailForm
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
    </SetupFrame>
  );
}
