"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { saveAdmin } from "./actions";

interface AdminFormProps {
  initial: { username: string; displayName: string; email: string; rank: "R5" | "R4" } | null;
}

export function AdminForm({ initial }: AdminFormProps) {
  const [state, formAction] = useActionState(saveAdmin, initialFormState);
  const rank = state.values?.rank ?? initial?.rank ?? "R5";
  const passwordHelp = initial
    ? "Leave blank to keep the current password."
    : `At least ${MIN_PASSWORD_LENGTH} characters.`;

  return (
    <form action={formAction}>
      <Stack spacing={2.5}>
        <Field
          name="username"
          label="Username"
          autoComplete="username"
          initialValue={initial?.username}
          state={state}
          required
        />
        <Field
          name="displayName"
          label="Display name"
          placeholder="Name shown to other leadership"
          initialValue={initial?.displayName}
          state={state}
          required
        />
        <Field
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          initialValue={initial?.email}
          state={state}
          helperText="Used to sign in and reset your password."
          required
        />
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <Field
            name="password"
            type="password"
            label="Password"
            autoComplete="new-password"
            state={state}
            helperText={passwordHelp}
            required={!initial}
          />
          <Field
            name="confirmPassword"
            type="password"
            label="Confirm password"
            autoComplete="new-password"
            state={state}
            required={!initial}
          />
        </Stack>
        <FormControl error={Boolean(state.fieldErrors?.rank)}>
          <FormLabel id="rank-label">Your alliance rank</FormLabel>
          <RadioGroup row aria-labelledby="rank-label" name="rank" defaultValue={rank} key={rank}>
            <FormControlLabel value="R5" control={<Radio />} label="R5" />
            <FormControlLabel value="R4" control={<Radio />} label="R4" />
          </RadioGroup>
          {state.fieldErrors?.rank && <FormHelperText>{state.fieldErrors.rank}</FormHelperText>}
        </FormControl>
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <FormFooter backHref="/setup">
          <SubmitButton>Continue</SubmitButton>
        </FormFooter>
      </Stack>
    </form>
  );
}
