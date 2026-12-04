import { NotBuiltYet } from "@/app/_shared/NotBuiltYet";
import { requireSiteAdmin } from "@/lib/auth/guards";

export const metadata = { title: "Leadership access | Alliance Tracker" };

export default async function LeadershipAccessPage() {
  await requireSiteAdmin();
  return (
    <NotBuiltYet
      title="Leadership access"
      description="Only R5 and R4 sign in. There is one R5; the site admin can be any rank. Chiefs are tracked as records and never need an account."
    />
  );
}
