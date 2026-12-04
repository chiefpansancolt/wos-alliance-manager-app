import type { RLevelValue } from "@/lib/chiefs/labels";

/** Only these R levels can own a responsibility. */
export const LEADER_LEVELS = ["R5", "R4"] as const satisfies readonly RLevelValue[];

export function isLeaderLevel(level: string): boolean {
  return (LEADER_LEVELS as readonly string[]).includes(level);
}

const LEVEL_ORDER: Record<string, number> = { R5: 0, R4: 1 };

/** R5 first, then R4, then by name. */
export function compareLeaders(
  a: { rLevel: string; name: string },
  b: { rLevel: string; name: string },
): number {
  return (
    (LEVEL_ORDER[a.rLevel] ?? 9) - (LEVEL_ORDER[b.rLevel] ?? 9) || a.name.localeCompare(b.name)
  );
}
