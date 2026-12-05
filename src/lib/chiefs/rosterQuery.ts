import {
  ACCOUNT_TYPES,
  CHIEF_STATUSES,
  MAX_FURNACE_LEVEL,
  MIN_FURNACE_LEVEL,
  R_LEVELS,
  parsePower,
  type AccountTypeValue,
  type ChiefStatusValue,
  type RLevelValue,
} from "./labels";
import { TIME_ZONES, type TimeZoneId } from "@/lib/timeZones";

export const ROSTER_PAGE_SIZE = 25;

type AllianceValue = "main" | "farm";
const ALLIANCES: readonly AllianceValue[] = ["main", "farm"];

export interface RosterFilters {
  q: string;
  alliance: AllianceValue[];
  accountType: AccountTypeValue[];
  rLevel: RLevelValue[];
  status: ChiefStatusValue[];
  region: TimeZoneId[];
  furnaceFrom?: number;
  furnaceTo?: number;
  powerMin?: number;
  powerMax?: number;
  page: number;
}

export type SearchParamsInput = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function pickAllowed<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
) {
  const parts = first(value).split(",");
  return allowed.filter((option) => parts.includes(option));
}

function furnaceLevel(value: string | string[] | undefined): number | undefined {
  const level = Number(first(value));
  const valid = Number.isInteger(level) && level >= MIN_FURNACE_LEVEL && level <= MAX_FURNACE_LEVEL;
  return valid ? level : undefined;
}

function power(value: string | string[] | undefined): number | undefined {
  return parsePower(first(value)) ?? undefined;
}

export function parseRosterQuery(params: SearchParamsInput): RosterFilters {
  const page = Number(first(params.page));
  return {
    q: first(params.q).trim().slice(0, 80),
    alliance: pickAllowed(params.alliance, ALLIANCES),
    accountType: pickAllowed(params.type, ACCOUNT_TYPES),
    rLevel: pickAllowed(params.r, R_LEVELS),
    status: pickAllowed(params.status, CHIEF_STATUSES),
    region: pickAllowed(params.region, TIME_ZONES),
    furnaceFrom: furnaceLevel(params.furnaceFrom),
    furnaceTo: furnaceLevel(params.furnaceTo),
    powerMin: power(params.powerMin),
    powerMax: power(params.powerMax),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** Counts the filters shown in the flyout. The search box and page are not filters. */
export function activeFilterCount(filters: RosterFilters): number {
  const lists = [
    filters.alliance,
    filters.accountType,
    filters.rLevel,
    filters.status,
    filters.region,
  ].filter((list) => list.length > 0).length;
  const furnace = filters.furnaceFrom !== undefined || filters.furnaceTo !== undefined ? 1 : 0;
  const powerRange = filters.powerMin !== undefined || filters.powerMax !== undefined ? 1 : 0;
  return lists + furnace + powerRange;
}

const LIST_PARAMS = [
  ["alliance", "alliance"],
  ["type", "accountType"],
  ["r", "rLevel"],
  ["status", "status"],
  ["region", "region"],
] as const;

/** Builds the query string for a roster URL. Empty filters are left out so URLs stay short. */
export function rosterQueryString(filters: Partial<RosterFilters>): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const [param, key] of LIST_PARAMS) {
    const list = filters[key];
    if (list && list.length > 0) params.set(param, list.join(","));
  }
  if (filters.furnaceFrom !== undefined) params.set("furnaceFrom", String(filters.furnaceFrom));
  if (filters.furnaceTo !== undefined) params.set("furnaceTo", String(filters.furnaceTo));
  if (filters.powerMin !== undefined) params.set("powerMin", String(filters.powerMin));
  if (filters.powerMax !== undefined) params.set("powerMax", String(filters.powerMax));
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}
