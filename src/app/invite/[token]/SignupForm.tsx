"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { INPUT_CLASS, LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { acceptInvite } from "./actions";

export function SignupForm({
  token,
  email,
  displayName,
}: {
  token: string;
  email: string | null;
  displayName: string;
}) {
  const t = useTranslations("invite");
  const [state, formAction] = useActionState(acceptInvite, initialFormState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="token" value={token} />
      {email === null ? (
        <Field
          name="email"
          type="email"
          label={t("email")}
          autoComplete="email"
          state={state}
          required
        />
      ) : (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="invite-email" className={LABEL_CLASS}>
            {t("email")}
          </label>
          <input
            id="invite-email"
            type="email"
            value={email}
            readOnly
            aria-describedby="invite-email-note"
            className={`${INPUT_CLASS} bg-subtle`}
          />
          <p id="invite-email-note" className="text-xs text-muted">
            {t("emailLocked")}
          </p>
        </div>
      )}
      <Field
        name="displayName"
        label={t("displayName")}
        initialValue={displayName}
        autoComplete="name"
        state={state}
        required
      />
      <Field
        name="password"
        type="password"
        label={t("password")}
        autoComplete="new-password"
        state={state}
        helperText={t("passwordHelp", { min: MIN_PASSWORD_LENGTH })}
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
