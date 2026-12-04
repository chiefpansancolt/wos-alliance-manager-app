"use client";

import { useActionState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { resetPassword } from "./actions";

export function ResetForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(resetPassword, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <Field
        name="newPassword"
        type="password"
        label="New password"
        autoComplete="new-password"
        autoFocus
        helperText={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        state={state}
        required
      />
      <Field
        name="confirmPassword"
        type="password"
        label="Confirm new password"
        autoComplete="new-password"
        state={state}
        required
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <SubmitButton>Set new password</SubmitButton>
    </form>
  );
}
