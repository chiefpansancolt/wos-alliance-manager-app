import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { safeNextPath } from "@/lib/auth/redirect";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in | Alliance Tracker" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold">Sign in</h1>
          <p className="mt-1 text-muted">
            Leadership only. Ask your alliance leader for an invite if you do not have an account.
          </p>
        </div>
        <LoginForm next={safeNextPath(next)} />
      </Panel>
    </AuthShell>
  );
}
