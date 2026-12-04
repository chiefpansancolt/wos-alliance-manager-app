import Chip from "@mui/material/Chip";
import { STATUS_LABELS, type ChiefStatusValue } from "@/lib/chiefs/labels";

const pill = { fontWeight: 600, borderRadius: 999 } as const;

export function AllianceChip({ kind }: { kind: "main" | "farm" }) {
  const isMain = kind === "main";
  return (
    <Chip
      size="small"
      label={kind.toUpperCase()}
      sx={{
        ...pill,
        bgcolor: isMain ? "text.primary" : "background.paper",
        color: isMain ? "background.paper" : "text.primary",
        border: 1,
        borderColor: "text.primary",
      }}
    />
  );
}

export function RLevelChip({ level }: { level: string }) {
  return (
    <Chip
      size="small"
      label={level}
      sx={{
        ...pill,
        bgcolor: "action.hover",
        color: "text.secondary",
        border: 1,
        borderColor: "divider",
      }}
    />
  );
}

const STATUS_STYLES: Record<ChiefStatusValue, object> = {
  active: {
    bgcolor: "primary.main",
    color: "primary.contrastText",
    border: 1,
    borderColor: "primary.main",
  },
  casual: {
    bgcolor: "background.paper",
    color: "primary.main",
    border: 1,
    borderColor: "primary.main",
  },
  inactive: {
    bgcolor: "background.paper",
    color: "text.secondary",
    border: "1px dashed",
    borderColor: "text.secondary",
  },
  away: { bgcolor: "action.hover", color: "text.secondary", border: 1, borderColor: "divider" },
};

export function StatusChip({ status }: { status: ChiefStatusValue }) {
  return (
    <Chip size="small" label={STATUS_LABELS[status]} sx={{ ...pill, ...STATUS_STYLES[status] }} />
  );
}
