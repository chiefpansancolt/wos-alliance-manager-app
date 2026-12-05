"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("account.profile");
  const [state, formAction] = useActionState(saveProfile, initialFormState);

  return (
    <Panel as="section" className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <Field
          name="username"
          label={t("username")}
          autoComplete="username"
          initialValue={initial.username}
          helperText={t("usernameHelp")}
          state={state}
          required
        />
        <Field
          name="displayName"
          label={t("displayName")}
          placeholder={t("displayNamePlaceholder")}
          initialValue={initial.displayName}
          helperText={t("displayNameHelp")}
          state={state}
          required
        />
        <Field
          name="email"
          type="email"
          label={t("email")}
          autoComplete="email"
          initialValue={initial.email}
          helperText={t("emailHelp")}
          state={state}
          required
        />
        {state.saved && <Alert severity="success">{t("saved")}</Alert>}
        <div>
          <SubmitButton>{t("save")}</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
