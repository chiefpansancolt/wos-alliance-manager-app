"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { FormFooter, SkipButton, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { SmtpFields, type SmtpDefaults } from "@/app/_shared/forms/SmtpFields";
import { Alert } from "@/app/_shared/ui/Alert";
import { saveEmail, skipEmail, testEmail } from "./actions";

export function EmailForm({ initial }: { initial: SmtpDefaults | null }) {
  const t = useTranslations("setup.email");
  const [state, formAction] = useActionState(saveEmail, initialFormState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <SmtpFields state={state} initial={initial} testAction={testEmail} />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <FormFooter backHref="/setup/alliances">
        <SkipButton action={skipEmail}>{t("skip")}</SkipButton>
        <SubmitButton>{t("continue")}</SubmitButton>
      </FormFooter>
    </form>
  );
}
