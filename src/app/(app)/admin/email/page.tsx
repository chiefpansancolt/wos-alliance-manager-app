import { AdminNotice } from "@/app/_shared/AdminNotice";
import { PageHeader } from "@/app/_shared/PageHeader";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { EmailSettingsForm } from "./EmailSettingsForm";

export const metadata = { title: "Email | Alliance Tracker" };

export default async function EmailPage() {
  await requireSiteAdmin();
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Email" description="Invites go out from your own mailbox over SMTP." />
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
