import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";

interface Stats {
  totalChiefs: number;
  mainAccounts: number;
  farmAccounts: number;
  activeChiefs: number;
}

export function RosterStats({ stats }: { stats: Stats }) {
  const items = [
    { label: "Total chiefs", value: stats.totalChiefs },
    { label: "Main accounts", value: stats.mainAccounts },
    { label: "Farm accounts", value: stats.farmAccounts },
    { label: "Active status", value: stats.activeChiefs },
  ];
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
        gap: 1.5,
      }}
    >
      {items.map((item) => (
        <Paper key={item.label} variant="outlined" sx={{ px: 2, py: 1.75 }}>
          <Box sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary" }}>{item.label}</Box>
          <Box sx={{ fontSize: 26, fontWeight: 700, mt: 0.5 }}>{item.value}</Box>
        </Paper>
      ))}
    </Box>
  );
}
