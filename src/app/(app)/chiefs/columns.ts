import type { RosterSortKey } from "@/lib/chiefs/rosterQuery";

export const ROSTER_COLUMNS = [
  { messageKey: "chief", sortKey: "name" },
  { messageKey: "chiefId", sortKey: "gameId" },
  { messageKey: "rLevel", sortKey: "rLevel" },
  { messageKey: "alliance", sortKey: "alliance" },
  { messageKey: "account", sortKey: "accountType" },
  { messageKey: "furnace", sortKey: "furnaceLevel" },
  { messageKey: "power", sortKey: "power" },
  { messageKey: "region", sortKey: null },
  { messageKey: "status", sortKey: "status" },
] as const satisfies readonly { messageKey: string; sortKey: RosterSortKey | null }[];

export const SORTABLE_COLUMNS = ROSTER_COLUMNS.flatMap(({ messageKey, sortKey }) =>
  sortKey ? [{ messageKey, sortKey }] : [],
);
