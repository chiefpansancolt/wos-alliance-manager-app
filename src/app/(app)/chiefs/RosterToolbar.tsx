"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/_shared/ui/Button";
import { INPUT_CLASS } from "@/app/_shared/ui/inputStyles";
import { activeFilterCount, rosterQueryString, type RosterFilters } from "@/lib/chiefs/rosterQuery";
import { FiltersDrawer } from "./FiltersDrawer";

const SEARCH_DEBOUNCE_MS = 350;

export function RosterToolbar({
  filters,
  showAllianceFilter,
}: {
  filters: RosterFilters;
  showAllianceFilter: boolean;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const lastPushedQuery = useRef(filters.q);
  const count = activeFilterCount(filters);

  useEffect(() => {
    if (query.trim() === lastPushedQuery.current) return;
    const timer = setTimeout(() => {
      lastPushedQuery.current = query.trim();
      const qs = rosterQueryString({ ...filters, q: query.trim(), page: 1 });
      startTransition(() => router.replace(qs ? `/chiefs?${qs}` : "/chiefs"));
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, filters, router]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input
        type="search"
        aria-label="Search chiefs"
        placeholder="Search by chief name or ID"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className={`${INPUT_CLASS} flex-[1_1_260px]`}
      />
      <div className="relative">
        <Button aria-haspopup="dialog" onClick={() => setDrawerOpen(true)}>
          Filters
          {count > 0 && <span className="sr-only">, {count} active</span>}
        </Button>
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-primary"
          >
            {count}
          </span>
        )}
      </div>
      <FiltersDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        showAllianceFilter={showAllianceFilter}
      />
    </div>
  );
}
