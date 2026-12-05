"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { SmtpFields, type SmtpDefaults } from "@/app/_shared/forms/SmtpFields";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import { saveEmailSettings, testEmailSettings } from "./actions";

export function EmailSettingsForm({ initial }: { initial: SmtpDefaults | null }) {
  const t = useTranslations("email");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(saveEmailSettings, initialFormState);

  return (
    <Panel className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-5">
        <h2 className="text-lg font-semibold">{t("formTitle")}</h2>
        <SmtpFields state={state} initial={initial} testAction={testEmailSettings} />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        {state.saved && <Alert severity="success">{t("saved")}</Alert>}
        <div>
          <SubmitButton>{common("save")}</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
