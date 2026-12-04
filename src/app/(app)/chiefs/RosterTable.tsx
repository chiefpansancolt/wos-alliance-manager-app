import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { TextLink } from "@/app/_shared/Links";
import { REGION_LABELS, formatFurnace, formatPower } from "@/lib/chiefs/labels";
import type { RegionValue, RLevelValue, ChiefStatusValue } from "@/lib/chiefs/labels";
import { AllianceChip, RLevelChip, StatusChip } from "./chips";

export interface RosterRow {
  id: string;
  name: string;
  gameId: string;
  rLevel: RLevelValue;
  alliance: "main" | "farm";
  accountType: "main" | "farm";
  mainChief: { id: string; name: string } | null;
  furnaceLevel: number;
  power: number;
  region: RegionValue;
  status: ChiefStatusValue;
}

function AccountCell({ row }: { row: RosterRow }) {
  if (row.accountType === "main") return <>Main</>;
  return (
    <>
      Farm
      <Box sx={{ fontSize: 12, color: "text.secondary" }}>
        {row.mainChief ? (
          <>
            Main: <TextLink href={`/chiefs/${row.mainChief.id}`}>{row.mainChief.name}</TextLink>
          </>
        ) : (
          "Unlinked"
        )}
      </Box>
    </>
  );
}

function RosterCard({ row }: { row: RosterRow }) {
  const details = [
    ["Chief ID", row.gameId],
    ["Furnace", formatFurnace(row.furnaceLevel)],
    ["Power", formatPower(row.power)],
    ["Region", REGION_LABELS[row.region]],
  ];
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1 }}>
        <TextLink href={`/chiefs/${row.id}`} sx={{ fontWeight: 600, fontSize: 16 }}>
          {row.name}
        </TextLink>
        <TextLink href={`/chiefs/${row.id}/edit`} sx={{ fontSize: 13, p: 1 }}>
          Edit
        </TextLink>
      </Box>
      <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", my: 1.25 }}>
        <AllianceChip kind={row.alliance} />
        <RLevelChip level={row.rLevel} />
        <StatusChip status={row.status} />
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.25 }}>
        {details.map(([label, value]) => (
          <Box key={label}>
            <Box sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}>{label}</Box>
            <Box sx={{ fontSize: 14 }}>{value}</Box>
          </Box>
        ))}
        <Box>
          <Box sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}>Account</Box>
          <Box sx={{ fontSize: 14 }}>
            <AccountCell row={row} />
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

const HEADERS = [
  "Chief",
  "Chief ID",
  "R level",
  "Alliance",
  "Account",
  "Furnace",
  "Power",
  "Region",
  "Status",
];

export function RosterTable({ rows }: { rows: RosterRow[] }) {
  return (
    <>
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ display: { xs: "none", md: "block" } }}
      >
        <Table sx={{ minWidth: 1040 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: "action.hover" }}>
              {HEADERS.map((header) => (
                <TableCell
                  key={header}
                  sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}
                >
                  {header}
                </TableCell>
              ))}
              <TableCell>
                <Box component="span" sx={{ position: "absolute", left: -9999 }}>
                  Actions
                </Box>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} sx={{ verticalAlign: "top" }}>
                <TableCell>
                  <TextLink href={`/chiefs/${row.id}`} sx={{ fontWeight: 600 }}>
                    {row.name}
                  </TextLink>
                </TableCell>
                <TableCell>{row.gameId}</TableCell>
                <TableCell>
                  <RLevelChip level={row.rLevel} />
                </TableCell>
                <TableCell>
                  <AllianceChip kind={row.alliance} />
                </TableCell>
                <TableCell>
                  <AccountCell row={row} />
                </TableCell>
                <TableCell>{formatFurnace(row.furnaceLevel)}</TableCell>
                <TableCell>{formatPower(row.power)}</TableCell>
                <TableCell>{REGION_LABELS[row.region]}</TableCell>
                <TableCell>
                  <StatusChip status={row.status} />
                </TableCell>
                <TableCell>
                  <TextLink href={`/chiefs/${row.id}/edit`} aria-label={`Edit ${row.name}`}>
                    Edit
                  </TextLink>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", gap: 1.5 }}>
        {rows.map((row) => (
          <RosterCard key={row.id} row={row} />
        ))}
      </Box>
    </>
  );
}
