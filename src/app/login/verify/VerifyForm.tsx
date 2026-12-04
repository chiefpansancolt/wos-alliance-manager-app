"use client";

import { useActionState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { TextLink } from "@/app/_shared/ui/Button";
import { verifyTwoFactor } from "./actions";

export function VerifyForm() {
  const [state, formAction] = useActionState(verifyTwoFactor, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <Field
        name="code"
        label="Code"
        autoComplete="one-time-code"
        autoFocus
        state={state}
        required
        helperText="The 6-digit code from your authenticator app, or a recovery code."
      />
      <SubmitButton>Verify</SubmitButton>
      <TextLink href="/login" className="self-start text-sm">
        Back to sign in
      </TextLink>
    </form>
  );
}
