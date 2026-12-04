import { NotBuiltYet } from "@/app/_shared/NotBuiltYet";
import { requireSiteAdmin } from "@/lib/auth/guards";

export const metadata = { title: "Email | Alliance Tracker" };

export default async function EmailPage() {
  await requireSiteAdmin();
  return (
    <NotBuiltYet title="Email" description="Invites go out from your own mailbox over SMTP." />
  );
}
