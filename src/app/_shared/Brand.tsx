import Box from "@mui/material/Box";

export function Brand() {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
      <Box
        aria-hidden
        sx={{ width: 32, height: 32, border: "2px solid #7cc4ff", borderRadius: "6px" }}
      />
      <Box
        component="strong"
        sx={{
          fontFamily: "var(--font-lilita), var(--font-plex-sans), sans-serif",
          fontSize: 20,
          fontWeight: 400,
          color: "#eaf3ff",
        }}
      >
        Alliance Tracker
      </Box>
    </Box>
  );
}
