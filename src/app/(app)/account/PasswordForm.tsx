"use client";

import { useActionState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { changePassword } from "./actions";

export function PasswordForm() {
  const [state, formAction] = useActionState(changePassword, initialFormState);

  return (
    <Panel as="section" className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Password</h2>
        <Field
          name="currentPassword"
          type="password"
          label="Current password"
          autoComplete="current-password"
          state={state}
          required
        />
        <Field
          name="newPassword"
          type="password"
          label="New password"
          autoComplete="new-password"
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
        {state.saved && (
          <Alert severity="success">Password updated. Your other devices were signed out.</Alert>
        )}
        <div>
          <SubmitButton>Update password</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
