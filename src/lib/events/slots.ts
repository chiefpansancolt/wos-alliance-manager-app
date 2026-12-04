interface RankableSlot {
  votes: number | null;
  position: number;
}

/** Most voted time first. Times without votes follow in the order they were entered. */
export function rankSlots<T extends RankableSlot>(slots: T[]): T[] {
  return [...slots].sort((a, b) => (b.votes ?? -1) - (a.votes ?? -1) || a.position - b.position);
}

/** The time that won the vote, or null when no votes were logged or the top two tie. */
export function topSlot<T extends RankableSlot>(slots: T[]): T | null {
  const ranked = rankSlots(slots);
  const [first, second] = ranked;
  if (!first || !first.votes) return null;
  return second && second.votes === first.votes ? null : first;
}
