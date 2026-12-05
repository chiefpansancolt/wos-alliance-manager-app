"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/app/_shared/ui/Button";
import { INPUT_CLASS, LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import {
  rosterQueryString,
  type RosterFilters,
  type RosterSortKey,
} from "@/lib/chiefs/rosterQuery";
import { SORTABLE_COLUMNS } from "./columns";

export function RosterSort({ filters }: { filters: RosterFilters }) {
  const t = useTranslations("chiefs.table");
  const router = useRouter();

  function go(next: Partial<RosterFilters>) {
    const qs = rosterQueryString({ ...filters, ...next, page: 1 });
    router.push(qs ? `/chiefs?${qs}` : "/chiefs");
  }

  return (
    <div className="flex items-end gap-2">
      <label className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={LABEL_CLASS}>{t("sortLabel")}</span>
        <select
          value={filters.sort}
          onChange={(event) => go({ sort: event.target.value as RosterSortKey, dir: "asc" })}
          className={INPUT_CLASS}
        >
          {SORTABLE_COLUMNS.map(({ messageKey, sortKey }) => (
            <option key={sortKey} value={sortKey}>
              {t(messageKey)}
            </option>
          ))}
        </select>
      </label>
      <Button onClick={() => go({ dir: filters.dir === "asc" ? "desc" : "asc" })}>
        <span aria-hidden="true">{filters.dir === "asc" ? "▲" : "▼"}</span>{" "}
        {t(filters.dir === "asc" ? "ascending" : "descending")}
      </Button>
    </div>
  );
}
