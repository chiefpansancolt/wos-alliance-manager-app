import { prisma } from "@/lib/prisma";
import { EmailForm } from "../EmailForm";
import { SetupFrame } from "../SetupFrame";
import { requireAdminSetupStep } from "../guard";

export const dynamic = "force-dynamic";

export default async function SetupEmailPage() {
  await requireAdminSetupStep("email");
  const saved = await prisma.smtpSettings.findUnique({ where: { id: "smtp" } });

  return (
    <SetupFrame
      active="email"
      title="Connect your email (optional)"
      description="Invites are sent from your own mailbox. You can skip this and set it up later under Email, which only the admin can open."
    >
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
