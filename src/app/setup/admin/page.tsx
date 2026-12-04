import { SetupFrame } from "../SetupFrame";
import { AdminForm } from "../AdminForm";
import { requireSetupStep } from "../guard";

export const dynamic = "force-dynamic";

export default async function SetupAdminPage() {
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
    <SetupFrame
      active="admin"
      title="Create the site admin account"
      description="The admin manages email and leadership access. The admin can be any rank."
    >
      <AdminForm initial={initial} />
    </SetupFrame>
  );
}
