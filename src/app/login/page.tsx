import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { AuthShell } from "@/app/_shared/AuthShell";
import { safeNextPath } from "@/lib/auth/redirect";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Sign in | Alliance Tracker" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthShell maxWidth={440}>
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Stack spacing={2.5}>
          <Box>
            <Typography variant="h1" sx={{ fontSize: 26, fontWeight: 600 }}>
              Sign in
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Leadership only. Ask your alliance leader for an invite if you do not have an account.
            </Typography>
          </Box>
          <LoginForm next={safeNextPath(next)} />
        </Stack>
      </Paper>
    </AuthShell>
  );
}
