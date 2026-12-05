"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { SelectField } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { LANGUAGE_NAMES, SUPPORTED_LOCALES, type Locale } from "@/i18n/locales";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import {
  DATE_FORMATS,
  NUMBER_FORMATS,
  NUMBER_FORMAT_LABELS,
  THEMES,
  type Preferences,
} from "@/lib/preferences";
import { savePreferences } from "./actions";

export function PreferencesForm({ initial, language }: { initial: Preferences; language: Locale }) {
  const t = useTranslations("account.preferences");
  const [state, formAction] = useActionState(savePreferences, initialFormState);

  return (
    <Panel as="section" className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <SelectField name="language" label={t("language")} initialValue={language} state={state}>
          {SUPPORTED_LOCALES.map((locale) => (
            <option key={locale} value={locale}>
              {LANGUAGE_NAMES[locale]}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="dateFormat"
          label={t("dateFormat")}
          initialValue={initial.dateFormat}
          state={state}
        >
          {DATE_FORMATS.map((format) => (
            <option key={format} value={format}>
              {t(`dates.${format}`)}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="numberFormat"
          label={t("numberFormat")}
          initialValue={initial.numberFormat}
          helperText={t("numberHelp")}
          state={state}
        >
          {NUMBER_FORMATS.map((format) => (
            <option key={format} value={format}>
              {NUMBER_FORMAT_LABELS[format]}
            </option>
          ))}
        </SelectField>
        <SelectField name="theme" label={t("theme")} initialValue={initial.theme} state={state}>
          {THEMES.map((theme) => (
            <option key={theme} value={theme}>
              {t(`themes.${theme}`)}
            </option>
          ))}
        </SelectField>
        <p className="text-xs text-muted">{t("utcNote")}</p>
        {state.saved && <Alert severity="success">{t("saved")}</Alert>}
        <div>
          <SubmitButton>{t("save")}</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
