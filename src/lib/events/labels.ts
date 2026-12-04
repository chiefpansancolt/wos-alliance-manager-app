export const EVENT_SCOPES = ["both", "main", "farm"] as const;
export const PARTICIPATION_LEVELS = ["always", "usually", "sometimes", "rarely"] as const;

export type EventScopeValue = (typeof EVENT_SCOPES)[number];
export type ParticipationValue = (typeof PARTICIPATION_LEVELS)[number];

export const SCOPE_LABELS: Record<EventScopeValue, string> = {
  both: "Both alliances",
  main: "Main alliance",
  farm: "Farm alliance",
};

export const PARTICIPATION_LABELS: Record<ParticipationValue, string> = {
  always: "Always",
  usually: "Usually",
  sometimes: "Sometimes",
  rarely: "Rarely",
};

/** Chiefs who take part often enough to count as regular participants. */
export const REGULAR_PARTICIPATION: ParticipationValue[] = ["always", "usually"];
