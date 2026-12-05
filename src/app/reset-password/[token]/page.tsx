import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/app/_shared/AuthShell";
import { Panel } from "@/app/_shared/ui/Panel";
import { pageTitle } from "@/i18n/metadata";
import { findValidReset } from "@/lib/auth/passwordReset";
import { ResetForm } from "./ResetForm";

export async function generateMetadata() {
  return { title: await pageTitle("reset") };
}

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [t, reset] = await Promise.all([getTranslations("reset"), findValidReset(token)]);

  return (
    <AuthShell maxWidth={440}>
      <Panel className="flex flex-col gap-5 p-5 sm:p-6">
        {reset ? (
          <>
            <div>
              <h1 className="text-[26px] leading-tight font-semibold">{t("title")}</h1>
              <p className="mt-1 text-muted">
                {t.rich("intro", {
                  name: reset.user.displayName,
                  strong: (chunks) => <strong className="text-fg">{chunks}</strong>,
                })}
              </p>
            </div>
            <ResetForm token={token} />
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <h1 className="text-[26px] leading-tight font-semibold">{t("linkInvalidTitle")}</h1>
            <p className="text-muted">{t("linkInvalidBody")}</p>
          </div>
        )}
      </Panel>
    </AuthShell>
  );
}
