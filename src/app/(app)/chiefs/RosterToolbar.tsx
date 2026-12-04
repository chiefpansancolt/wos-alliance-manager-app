"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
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
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.25, alignItems: "center" }}>
      <TextField
        type="search"
        placeholder="Search by chief name or ID"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        slotProps={{ htmlInput: { "aria-label": "Search chiefs" } }}
        sx={{ flex: "1 1 260px", bgcolor: "background.paper" }}
      />
      <Badge badgeContent={count} color="primary" invisible={count === 0}>
        <Button
          variant="outlined"
          color="inherit"
          size="large"
          aria-haspopup="dialog"
          onClick={() => setDrawerOpen(true)}
        >
          Filters
        </Button>
      </Badge>
      <FiltersDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        showAllianceFilter={showAllianceFilter}
      />
    </Box>
  );
}
