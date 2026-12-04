import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { SetupStepKey } from "@/lib/setup/steps";
import { StepIndicator } from "./StepIndicator";

interface SetupFrameProps {
  active: SetupStepKey;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function SetupFrame({ active, title, description, children }: SetupFrameProps) {
  return (
    <Stack spacing={2.5}>
      <StepIndicator active={active} />
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: 26, fontWeight: 600 }}>
              {title}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {description}
            </Typography>
          </Box>
          {children}
        </Stack>
      </Paper>
    </Stack>
  );
}
