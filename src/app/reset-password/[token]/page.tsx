import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { findValidReset } from "@/lib/auth/passwordReset";
import { ResetForm } from "./ResetForm";

export const metadata = { title: "Reset your password | Alliance Tracker" };

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const reset = await findValidReset(token);

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        {reset ? (
          <>
            <div>
              <h1 className="text-[26px] leading-tight font-semibold">Set a new password</h1>
              <p className="mt-1 text-muted">
                For <strong className="text-fg">{reset.user.displayName}</strong>. You will be
                signed out everywhere and asked to sign in again.
              </p>
            </div>
            <ResetForm token={token} />
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <h1 className="text-[26px] leading-tight font-semibold">
              This link is invalid or has expired
            </h1>
            <p className="text-muted">Ask the site admin to send you a new reset email.</p>
          </div>
        )}
      </Panel>
    </AuthShell>
  );
}
