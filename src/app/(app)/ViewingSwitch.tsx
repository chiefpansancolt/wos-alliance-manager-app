"use client";

import { useTransition } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { Viewing } from "@/lib/viewing";
import { setViewing } from "./actions";

const OPTIONS: { value: Viewing; label: string }[] = [
  { value: "both", label: "Both" },
  { value: "main", label: "Main" },
  { value: "farm", label: "Farm" },
];

export function ViewingSwitch({ viewing }: { viewing: Viewing }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Box
      role="group"
      aria-label="Viewing"
      sx={{ display: "flex", flexDirection: "column", gap: 1 }}
    >
      <Box component="span" sx={{ fontSize: 12, fontWeight: 600, color: "#9fb6d3" }}>
        VIEWING
      </Box>
      <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
        {OPTIONS.map(({ value, label }) => {
          const selected = value === viewing;
          return (
            <Button
              key={value}
              aria-pressed={selected}
              disabled={isPending}
              onClick={() => startTransition(() => setViewing(value))}
              sx={{
                minHeight: 44,
                px: 1.5,
                minWidth: 0,
                borderRadius: "6px",
                fontSize: 13,
                fontWeight: selected ? 600 : 500,
                textTransform: "none",
                border: "1px solid",
                borderColor: selected ? "#7cc4ff" : "#244268",
                bgcolor: selected ? "#7cc4ff" : "transparent",
                color: selected ? "#0b1b33" : "#eaf3ff",
                "&:hover": { bgcolor: selected ? "#7cc4ff" : "rgba(124,196,255,0.12)" },
                "&.Mui-disabled": { color: selected ? "#0b1b33" : "#eaf3ff", opacity: 0.7 },
              }}
            >
              {label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}
