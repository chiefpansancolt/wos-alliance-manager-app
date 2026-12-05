import { useTranslations } from "next-intl";

export function AdminNotice() {
  const t = useTranslations("common");
  return (
    <div className="rounded-md border border-dashed border-muted bg-surface px-3.5 py-2.5 text-[13px] text-muted">
      <strong className="text-fg">{t("adminOnlyLabel")}</strong> {t("adminOnlyBody")}
    </div>
  );
}
