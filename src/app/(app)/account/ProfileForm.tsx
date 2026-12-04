"use client";

import { useActionState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import { saveProfile } from "./actions";

export function ProfileForm({
  initial,
}: {
  initial: { username: string; displayName: string; email: string };
}) {
  const [state, formAction] = useActionState(saveProfile, initialFormState);

  return (
    <Panel as="section" className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Profile</h2>
        <Field
          name="username"
          label="Username"
          autoComplete="username"
          initialValue={initial.username}
          helperText="Used to sign in."
          state={state}
          required
        />
        <Field
          name="displayName"
          label="Display name"
          placeholder="Name shown to other leadership"
          initialValue={initial.displayName}
          helperText="Shown on notes and assignments."
          state={state}
          required
        />
        <Field
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          initialValue={initial.email}
          helperText="Used for sign-in and password reset."
          state={state}
          required
        />
        {state.saved && <Alert severity="success">Profile saved.</Alert>}
        <div>
          <SubmitButton>Save profile</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
