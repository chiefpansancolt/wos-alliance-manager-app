import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Brand } from "@/app/_shared/Brand";

export default function SetupLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      <Box
        component="header"
        sx={{
          bgcolor: "#0e2240",
          px: { xs: 2, sm: 4 },
          py: 2,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
        }}
      >
        <Brand />
        <Typography sx={{ ml: "auto", fontSize: 13, color: "#9fb6d3" }}>
          First-time setup
        </Typography>
      </Box>
      <Box sx={{ maxWidth: 680, mx: "auto", px: 2.5, py: 4 }}>{children}</Box>
    </Box>
  );
}
