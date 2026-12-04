import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Brand } from "./Brand";

interface AuthShellProps {
  headerLabel?: string;
  maxWidth?: number;
  children: React.ReactNode;
}

export function AuthShell({ headerLabel, maxWidth = 680, children }: AuthShellProps) {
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
        {headerLabel && (
          <Typography sx={{ ml: "auto", fontSize: 13, color: "#9fb6d3" }}>{headerLabel}</Typography>
        )}
      </Box>
      <Box sx={{ maxWidth, mx: "auto", px: 2.5, py: 4 }}>{children}</Box>
    </Box>
  );
}
