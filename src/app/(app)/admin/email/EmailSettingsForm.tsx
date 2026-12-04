"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { SmtpFields, type SmtpDefaults } from "@/app/_shared/forms/SmtpFields";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import { saveEmailSettings, testEmailSettings } from "./actions";

export function EmailSettingsForm({ initial }: { initial: SmtpDefaults | null }) {
  const [state, formAction] = useActionState(saveEmailSettings, initialFormState);

  return (
    <Panel className="max-w-3xl p-5">
      <form action={formAction} noValidate className="flex flex-col gap-5">
        <h2 className="text-lg font-semibold">Email (your mailbox)</h2>
        <SmtpFields state={state} initial={initial} testAction={testEmailSettings} />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        {state.saved && <Alert severity="success">Email settings saved.</Alert>}
        <div>
          <SubmitButton>Save</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
