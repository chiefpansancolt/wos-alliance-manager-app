import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/app/_shared/AuthShell";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import { pageTitle } from "@/i18n/metadata";
import { safeNextPath } from "@/lib/auth/redirect";
import { LoginForm } from "./LoginForm";

export async function generateMetadata() {
  return { title: await pageTitle("signIn") };
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; reset?: string }>;
}) {
  const { next, reset } = await searchParams;
  const t = await getTranslations("login");

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold">{t("title")}</h1>
          <p className="mt-1 text-muted">{t("intro")}</p>
        </div>
        {reset === "1" && <Alert severity="success">{t("passwordChanged")}</Alert>}
        <LoginForm next={safeNextPath(next)} />
      </Panel>
    </AuthShell>
  );
}
