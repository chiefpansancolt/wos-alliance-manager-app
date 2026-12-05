"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Choice, ChoiceGroup } from "@/app/_shared/ui/Choice";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { saveAdmin } from "./actions";

interface AdminFormProps {
  initial: { username: string; displayName: string; email: string; rank: "R5" | "R4" } | null;
}

export function AdminForm({ initial }: AdminFormProps) {
  const t = useTranslations("setup.admin");
  const [state, formAction] = useActionState(saveAdmin, initialFormState);
  const rank = state.values?.rank ?? initial?.rank ?? "R5";
  const passwordHelp = initial
    ? t("keepPassword")
    : t("passwordHelp", { min: MIN_PASSWORD_LENGTH });

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Field
        name="username"
        label={t("username")}
        autoComplete="username"
        initialValue={initial?.username}
        state={state}
        required
      />
      <Field
        name="displayName"
        label={t("displayName")}
        placeholder={t("displayNamePlaceholder")}
        initialValue={initial?.displayName}
        state={state}
        required
      />
      <Field
        name="email"
        type="email"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        autoComplete="email"
        initialValue={initial?.email}
        state={state}
        helperText={t("emailHelp")}
        required
      />
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="password"
          type="password"
          label={t("password")}
          autoComplete="new-password"
          state={state}
          helperText={passwordHelp}
          required={!initial}
        />
        <Field
          name="confirmPassword"
          type="password"
          label={t("confirmPassword")}
          autoComplete="new-password"
          state={state}
          required={!initial}
        />
      </div>
      <ChoiceGroup legend={t("rank")} row error={state.fieldErrors?.rank}>
        <Choice
          type="radio"
          name="rank"
          value="R5"
          label="R5"
          defaultChecked={rank === "R5"}
          key={`${rank}-R5`}
        />
        <Choice
          type="radio"
          name="rank"
          value="R4"
          label="R4"
          defaultChecked={rank === "R4"}
          key={`${rank}-R4`}
        />
      </ChoiceGroup>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <FormFooter backHref="/setup">
        <SubmitButton>{t("continue")}</SubmitButton>
      </FormFooter>
    </form>
  );
}
