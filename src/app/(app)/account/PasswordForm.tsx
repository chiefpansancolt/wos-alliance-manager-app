"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { changePassword } from "./actions";

export function PasswordForm() {
  const t = useTranslations("account.password");
  const [state, formAction] = useActionState(changePassword, initialFormState);

  return (
    <Panel as="section" className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <Field
          name="currentPassword"
          type="password"
          label={t("current")}
          autoComplete="current-password"
          state={state}
          required
        />
        <Field
          name="newPassword"
          type="password"
          label={t("new")}
          autoComplete="new-password"
          helperText={t("help", { min: MIN_PASSWORD_LENGTH })}
          state={state}
          required
        />
        <Field
          name="confirmPassword"
          type="password"
          label={t("confirm")}
          autoComplete="new-password"
          state={state}
          required
        />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        {state.saved && <Alert severity="success">{t("saved")}</Alert>}
        <div>
          <SubmitButton>{t("update")}</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
