import { redirect } from "next/navigation";
import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { getPendingTwoFactor } from "@/lib/auth/pendingTwoFactor";
import { VerifyForm } from "./VerifyForm";

export const metadata = { title: "Two-factor sign in | Alliance Tracker" };

export default async function VerifyPage() {
  if (!(await getPendingTwoFactor())) redirect("/login");

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold">Two-factor authentication</h1>
          <p className="mt-1 text-muted">Enter the code to finish signing in.</p>
        </div>
        <VerifyForm />
      </Panel>
    </AuthShell>
  );
}
