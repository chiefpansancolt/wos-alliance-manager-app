"use client";

import { useActionState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { signIn } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signIn, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="next" value={next} />
      {state.error && <Alert severity="error">{state.error}</Alert>}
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
    </form>
  );
}
