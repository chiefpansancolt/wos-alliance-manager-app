import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/app/_shared/AuthShell";

export default async function SetupLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations("setup");
  return <AuthShell headerLabel={t("headerLabel")}>{children}</AuthShell>;
}
