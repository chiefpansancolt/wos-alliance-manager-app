"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { DatabaseStatus } from "@/lib/setup/state";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { saveDatabase } from "./actions";

function StatusRow({ label, ok, okLabel, failLabel }: StatusRowProps) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 1,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        px: 2,
        py: 1.25,
      }}
    >
      <span>{label}</span>
      <Chip
        size="small"
        label={ok ? okLabel : failLabel}
        color={ok ? "primary" : "error"}
        sx={{ fontWeight: 600 }}
      />
    </Box>
  );
}

interface StatusRowProps {
  label: string;
  ok: boolean;
  okLabel: string;
  failLabel: string;
}

const PROBLEM_MESSAGES: Record<Exclude<DatabaseStatus, "ready">, string> = {
  unreachable:
    "The server cannot reach Postgres. Check DATABASE_URL in the server settings, then reload this page.",
  "needs-migration":
    "Postgres is reachable but the tables do not exist yet. Run the database migrations, then reload this page.",
};

export function DatabaseForm({ status, publicUrl }: { status: DatabaseStatus; publicUrl: string }) {
  const [state, formAction] = useActionState(saveDatabase, initialFormState);
  const ready = status === "ready";

  return (
    <form action={formAction} noValidate>
      <Stack spacing={2.5}>
        <Stack spacing={1}>
          <StatusRow
            label="Postgres database connection"
            ok={status !== "unreachable"}
            okLabel="Connected"
            failLabel="Not connected"
          />
          <StatusRow label="Tables created" ok={ready} okLabel="Done" failLabel="Not ready" />
        </Stack>
        {!ready && <Alert severity="error">{PROBLEM_MESSAGES[status]}</Alert>}
        <Typography variant="body2" color="text.secondary">
          The database connection comes from the server settings, not from this page.
        </Typography>
        <Field
          name="publicUrl"
          type="url"
          label="Public address of this site"
          placeholder="https://your-domain"
          initialValue={publicUrl}
          state={state}
          helperText="Used for the sign-up links you send out."
          required
        />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <FormFooter>
          <SubmitButton disabled={!ready}>Continue</SubmitButton>
        </FormFooter>
      </Stack>
    </form>
  );
}
