import { decimalSeparator, type NumberFormat } from "@/lib/preferences";

export const R_LEVELS = ["R5", "R4", "R3", "R2", "R1"] as const;
export const ACCOUNT_TYPES = ["main", "farm"] as const;
export const CHIEF_STATUSES = ["active", "casual", "inactive", "away"] as const;
export const REGIONS = ["na_east", "na_west", "eu", "asia", "sa", "oceania"] as const;

export type RLevelValue = (typeof R_LEVELS)[number];
export type AccountTypeValue = (typeof ACCOUNT_TYPES)[number];
export type ChiefStatusValue = (typeof CHIEF_STATUSES)[number];
export type RegionValue = (typeof REGIONS)[number];

export const MIN_FURNACE_LEVEL = 1;
export const MAX_FURNACE_LEVEL = 40;
const LAST_PLAIN_FURNACE_LEVEL = 30;

/**
 * The game reports the furnace as a raw level: 35 is FC1 and each FC step adds 5, with four
 * sub-steps between (56 is FC5-1). The roster keeps whole FC levels only.
 */
export function furnaceFromGameLevel(gameLevel: number): number {
  if (gameLevel <= LAST_PLAIN_FURNACE_LEVEL) return Math.max(MIN_FURNACE_LEVEL, gameLevel);
  const fireCrystal = Math.floor(gameLevel / 5) - 6;
  return Math.min(MAX_FURNACE_LEVEL, LAST_PLAIN_FURNACE_LEVEL + Math.max(0, fireCrystal));
}

/** Furnace levels run 1 to 30, then FC1 to FC10, stored as 31 to 40. */
export function formatFurnace(level: number): string {
  return level <= LAST_PLAIN_FURNACE_LEVEL
    ? String(level)
    : `FC${level - LAST_PLAIN_FURNACE_LEVEL}`;
}

export function furnaceOptions(): { value: number; label: string }[] {
  const options = [];
  for (let level = MAX_FURNACE_LEVEL; level >= MIN_FURNACE_LEVEL; level--) {
    options.push({ value: level, label: formatFurnace(level) });
  }
  return options;
}

const POWER_UNITS = [
  { size: 1e9, suffix: "B", decimals: 2 },
  { size: 1e6, suffix: "M", decimals: 1 },
  { size: 1e3, suffix: "K", decimals: 1 },
] as const;

export function formatPower(power: number, format: NumberFormat = "comma"): string {
  for (const [index, unit] of POWER_UNITS.entries()) {
    if (power < unit.size) continue;
    const rounded = Number((power / unit.size).toFixed(unit.decimals));
    const higher = POWER_UNITS[index - 1];
    if (higher && rounded >= 1000) return formatPower(higher.size, format);
    return `${String(rounded).replace(".", decimalSeparator(format))}${unit.suffix}`;
  }
  return String(power);
}

const POWER_UNIT_SIZES: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

/** Reads "312000000", "312,000,000", or a short form such as "312M". Returns null when unreadable. */
export function parsePower(input: string): number | null {
  const match = /^(\d+(?:\.\d+)?)([kmb])?$/i.exec(input.replace(/[\s,_]/g, ""));
  if (!match) return null;
  const unit = match[2] ? POWER_UNIT_SIZES[match[2].toLowerCase()] : 1;
  return Math.round(Number(match[1]) * unit);
}
