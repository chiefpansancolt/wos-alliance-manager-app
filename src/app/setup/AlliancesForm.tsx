"use client";

import { useActionState, useState } from "react";
import Alert from "@mui/material/Alert";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState, type FormState } from "@/app/_shared/forms/formState";
import { saveAlliances } from "./actions";

export interface AllianceDefaults {
  name: string;
  tag: string;
  serverNumber: string;
}

interface AllianceFieldsProps {
  prefix: "main" | "farm";
  title: string;
  state: FormState;
  defaults?: AllianceDefaults;
  showFields?: boolean;
  children?: React.ReactNode;
}

function AllianceFields({
  prefix,
  title,
  state,
  defaults,
  showFields = true,
  children,
}: AllianceFieldsProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={1.5}>
        <Typography component="h2" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {children}
        {showFields && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Field
              name={`${prefix}Name`}
              label="Alliance name"
              initialValue={defaults?.name}
              state={state}
              required
            />
            <Field
              name={`${prefix}Tag`}
              label="Tag"
              placeholder="e.g. ABC"
              initialValue={defaults?.tag}
              state={state}
              required
              sx={{ minWidth: { sm: 140 } }}
            />
            <Field
              name={`${prefix}ServerNumber`}
              numeric
              label="State / server"
              placeholder="Number"
              initialValue={defaults?.serverNumber}
              state={state}
              required
              sx={{ minWidth: { sm: 160 } }}
            />
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}

export function AlliancesForm({
  main,
  farm,
}: {
  main?: AllianceDefaults;
  farm?: AllianceDefaults;
}) {
  const [state, formAction] = useActionState(saveAlliances, initialFormState);
  const [trackFarm, setTrackFarm] = useState(
    farm !== undefined || state.values?.trackFarm === "on",
  );

  return (
    <form action={formAction} noValidate>
      <Stack spacing={2.5}>
        <AllianceFields prefix="main" title="Main alliance" state={state} defaults={main} />
        <AllianceFields
          prefix="farm"
          title="Farm alliance (optional)"
          state={state}
          defaults={farm}
          showFields={trackFarm}
        >
          <FormControlLabel
            control={
              <Checkbox
                name="trackFarm"
                checked={trackFarm}
                onChange={(event) => setTrackFarm(event.target.checked)}
              />
            }
            label="Also track a farm alliance"
          />
        </AllianceFields>
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <FormFooter backHref="/setup/admin">
          <SubmitButton>Continue</SubmitButton>
        </FormFooter>
      </Stack>
    </form>
  );
}
