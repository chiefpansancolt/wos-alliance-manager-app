export const EVENT_SCOPES = ["both", "main", "farm"] as const;
export const PARTICIPATION_LEVELS = ["always", "usually", "sometimes", "rarely"] as const;

export type EventScopeValue = (typeof EVENT_SCOPES)[number];
export type ParticipationValue = (typeof PARTICIPATION_LEVELS)[number];

/** Chiefs who take part often enough to count as regular participants. */
export const REGULAR_PARTICIPATION: ParticipationValue[] = ["always", "usually"];
