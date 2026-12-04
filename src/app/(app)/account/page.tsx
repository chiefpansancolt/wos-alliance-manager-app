import { PageHeader } from "@/app/_shared/PageHeader";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { PasswordForm } from "./PasswordForm";
import { PreferencesForm } from "./PreferencesForm";
import { ProfileForm } from "./ProfileForm";
import { TwoFactorPanel } from "./TwoFactorPanel";

export const metadata = { title: "Account settings | Alliance Tracker" };

export default async function AccountPage() {
  const user = await requireUser();
  const codesLeft = user.twoFactorEnabled
    ? await prisma.recoveryCode.count({ where: { userId: user.id, usedAt: null } })
    : 0;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Account settings"
        description="These settings only affect your own login."
      />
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
