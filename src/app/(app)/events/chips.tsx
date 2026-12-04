import clsx from "clsx";
import { Chip } from "@/app/_shared/ui/Chip";
import {
  PARTICIPATION_LABELS,
  STATUS_LABELS,
  type EventScopeValue,
  type EventStatusValue,
  type ParticipationValue,
} from "@/lib/events/labels";

const SCOPE_STYLES: Record<EventScopeValue, string> = {
  both: "border-line bg-subtle text-muted",
  main: "border-fg bg-fg text-surface",
  farm: "border-fg bg-surface text-fg",
};

export function ScopeChip({ scope }: { scope: EventScopeValue }) {
  return <Chip className={SCOPE_STYLES[scope]}>{scope.toUpperCase()}</Chip>;
}

export function EventStatusChip({ status }: { status: EventStatusValue }) {
  return (
    <Chip
      className={clsx(
        status === "upcoming"
          ? "border-primary bg-primary text-on-primary"
          : "border-dashed border-muted bg-surface text-muted",
      )}
    >
      {STATUS_LABELS[status]}
    </Chip>
  );
}

const PARTICIPATION_STYLES: Record<ParticipationValue, string> = {
  always: "border-primary bg-primary text-on-primary",
  usually: "border-primary bg-surface text-link",
  sometimes: "border-dashed border-muted bg-surface text-muted",
  rarely: "border-dashed border-muted bg-surface text-muted",
};

export function ParticipationChip({ level }: { level: ParticipationValue | null }) {
  if (!level) return <Chip className="border-line bg-subtle text-muted">Not rated</Chip>;
  return <Chip className={PARTICIPATION_STYLES[level]}>{PARTICIPATION_LABELS[level]}</Chip>;
}
