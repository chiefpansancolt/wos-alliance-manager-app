import { useTranslations } from "next-intl";
import { Chip } from "@/app/_shared/ui/Chip";
import type { EventScopeValue, ParticipationValue } from "@/lib/events/labels";

const SCOPE_STYLES: Record<EventScopeValue, string> = {
  both: "border-line bg-subtle text-muted",
  main: "border-fg bg-fg text-surface",
  farm: "border-fg bg-surface text-fg",
};

export function ScopeChip({ scope }: { scope: EventScopeValue }) {
  const t = useTranslations("labels.scopeShort");
  return <Chip className={`${SCOPE_STYLES[scope]} uppercase`}>{t(scope)}</Chip>;
}

const PARTICIPATION_STYLES: Record<ParticipationValue, string> = {
  always: "border-primary bg-primary text-on-primary",
  usually: "border-primary bg-surface text-link",
  sometimes: "border-dashed border-muted bg-surface text-muted",
  rarely: "border-dashed border-muted bg-surface text-muted",
};

export function ParticipationChip({ level }: { level: ParticipationValue | null }) {
  const t = useTranslations("labels.participation");
  const events = useTranslations("events.chips");
  if (!level) return <Chip className="border-line bg-subtle text-muted">{events("notRated")}</Chip>;
  return <Chip className={PARTICIPATION_STYLES[level]}>{t(level)}</Chip>;
}
