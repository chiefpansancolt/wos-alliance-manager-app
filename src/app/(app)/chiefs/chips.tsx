import clsx from "clsx";
import { Chip } from "@/app/_shared/ui/Chip";
import { STATUS_LABELS, type ChiefStatusValue } from "@/lib/chiefs/labels";

export function AllianceChip({ kind }: { kind: "main" | "farm" }) {
  return (
    <Chip
      className={clsx("border-fg", kind === "main" ? "bg-fg text-surface" : "bg-surface text-fg")}
    >
      {kind.toUpperCase()}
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
  return <Chip className={STATUS_STYLES[status]}>{STATUS_LABELS[status]}</Chip>;
}
