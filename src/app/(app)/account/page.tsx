import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/app/_shared/PageHeader";
import { requireUser } from "@/lib/auth/guards";
import { pageTitle } from "@/i18n/metadata";
import { localeOf } from "@/i18n/locales";
import { prisma } from "@/lib/prisma";
import { PasswordForm } from "./PasswordForm";
import { PreferencesForm } from "./PreferencesForm";
import { ProfileForm } from "./ProfileForm";
import { TwoFactorPanel } from "./TwoFactorPanel";

export async function generateMetadata() {
  return { title: await pageTitle("account") };
}

export default async function AccountPage() {
  const [t, user] = await Promise.all([getTranslations("account"), requireUser()]);
  const codesLeft = user.twoFactorEnabled
    ? await prisma.recoveryCode.count({ where: { userId: user.id, usedAt: null } })
    : 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t("title")} description={t("description")} />
      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-5">
          <ProfileForm
            initial={{ username: user.username, displayName: user.displayName, email: user.email }}
          />
          <PasswordForm />
        </div>
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-5">
          <TwoFactorPanel enabled={user.twoFactorEnabled} codesLeft={codesLeft} />
          <PreferencesForm
            language={localeOf(user.language)}
            initial={{
              theme: user.theme,
              dateFormat: user.dateFormat,
              numberFormat: user.numberFormat,
            }}
          />
        </div>
      </div>
    </div>
  );
}
