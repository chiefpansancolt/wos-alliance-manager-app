import type { RosterSortKey } from "@/lib/chiefs/rosterQuery";

export const ROSTER_COLUMNS = [
  { label: "chief", sortKey: "name" },
  { label: "chiefId", sortKey: "gameId" },
  { label: "rLevel", sortKey: "rLevel" },
  { label: "alliance", sortKey: "alliance" },
  { label: "account", sortKey: "accountType" },
  { label: "furnace", sortKey: "furnaceLevel" },
  { label: "power", sortKey: "power" },
  { label: "region", sortKey: null },
  { label: "status", sortKey: "status" },
] as const satisfies readonly { label: string; sortKey: RosterSortKey | null }[];

export const SORTABLE_COLUMNS = ROSTER_COLUMNS.flatMap(({ label, sortKey }) =>
  sortKey ? [{ label, sortKey }] : [],
);
