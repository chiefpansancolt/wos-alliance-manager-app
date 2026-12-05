import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { pageTitle } from "@/i18n/metadata";
import { getPendingTwoFactor } from "@/lib/auth/pendingTwoFactor";
import { VerifyForm } from "./VerifyForm";

export async function generateMetadata() {
  return { title: await pageTitle("twoFactor") };
}

export default async function VerifyPage() {
  if (!(await getPendingTwoFactor())) redirect("/login");
  const t = await getTranslations("verify");

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold">{t("title")}</h1>
          <p className="mt-1 text-muted">{t("intro")}</p>
        </div>
        <VerifyForm />
      </Panel>
    </AuthShell>
  );
}
