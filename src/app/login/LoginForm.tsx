"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Stack from "@mui/material/Stack";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { signIn } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signIn, initialFormState);

  return (
    <form action={formAction}>
      <input type="hidden" name="next" value={next} />
      <Stack spacing={2.5}>
        {state.error && (
          <Alert severity="error" role="alert">
            {state.error}
          </Alert>
        )}
        <Field
          name="identifier"
          label="Username or email"
          autoComplete="username"
          autoFocus
          state={state}
          required
        />
        <Field
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          state={state}
          required
        />
        <SubmitButton>Sign in</SubmitButton>
      </Stack>
    </form>
  );
}
