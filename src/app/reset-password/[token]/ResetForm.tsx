"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { resetPassword } from "./actions";

export function ResetForm({ token }: { token: string }) {
  const t = useTranslations("reset");
  const [state, formAction] = useActionState(resetPassword, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      <Field
        name="newPassword"
        type="password"
        label={t("newPassword")}
        autoComplete="new-password"
        autoFocus
        helperText={t("passwordHelp", { min: MIN_PASSWORD_LENGTH })}
        state={state}
        required
      />
      <Field
        name="confirmPassword"
        type="password"
        label={t("confirmPassword")}
        autoComplete="new-password"
        state={state}
        required
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <SubmitButton>{t("submit")}</SubmitButton>
    </form>
  );
}
