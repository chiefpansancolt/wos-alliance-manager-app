import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Chip } from "@/app/_shared/ui/Chip";
import type { ChiefStatusValue } from "@/lib/chiefs/labels";

export function AllianceChip({ kind }: { kind: "main" | "farm" }) {
  const t = useTranslations("labels.accountType");
  return (
    <Chip
      className={clsx(
        "border-fg uppercase",
        kind === "main" ? "bg-fg text-surface" : "bg-surface text-fg",
      )}
    >
      {t(kind)}
    </Chip>
  );
}

export function RLevelChip({ level }: { level: string }) {
  return <Chip className="border-line bg-subtle text-muted">{level}</Chip>;
}

const STATUS_STYLES: Record<ChiefStatusValue, string> = {
  active: "border-primary bg-primary text-on-primary",
  casual: "border-primary bg-surface text-link",
  inactive: "border-dashed border-muted bg-surface text-muted",
  away: "border-line bg-subtle text-muted",
};

export function StatusChip({ status }: { status: ChiefStatusValue }) {
  const t = useTranslations("labels.status");
  return <Chip className={STATUS_STYLES[status]}>{t(status)}</Chip>;
}
