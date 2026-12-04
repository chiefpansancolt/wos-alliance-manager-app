"use client";

import { useActionState } from "react";
import { SelectField } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Panel } from "@/app/_shared/ui/Panel";
import {
  DATE_FORMATS,
  DATE_FORMAT_LABELS,
  NUMBER_FORMATS,
  NUMBER_FORMAT_LABELS,
  THEMES,
  THEME_LABELS,
  type Preferences,
} from "@/lib/preferences";
import { savePreferences } from "./actions";

const LANGUAGES = [
  { value: "en", label: "English", available: true },
  { value: "es", label: "Español", available: false },
  { value: "fr", label: "Français", available: false },
  { value: "de", label: "Deutsch", available: false },
  { value: "pt", label: "Português", available: false },
];

export function PreferencesForm({ initial }: { initial: Preferences }) {
  const [state, formAction] = useActionState(savePreferences, initialFormState);

  return (
    <Panel as="section" className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Preferences</h2>
        <SelectField
          name="language"
          label="Language"
          initialValue="en"
          helperText="Other languages are not available yet."
          state={state}
        >
          {LANGUAGES.map((language) => (
            <option key={language.value} value={language.value} disabled={!language.available}>
              {language.label}
              {language.available ? "" : " (coming soon)"}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="dateFormat"
          label="Date format"
          initialValue={initial.dateFormat}
          state={state}
        >
          {DATE_FORMATS.map((format) => (
            <option key={format} value={format}>
              {DATE_FORMAT_LABELS[format]}
            </option>
          ))}
        </SelectField>
        <SelectField
          name="numberFormat"
          label="Number format"
          initialValue={initial.numberFormat}
          helperText="Used for power and other numbers."
          state={state}
        >
          {NUMBER_FORMATS.map((format) => (
            <option key={format} value={format}>
              {NUMBER_FORMAT_LABELS[format]}
            </option>
          ))}
        </SelectField>
        <SelectField name="theme" label="Theme" initialValue={initial.theme} state={state}>
          {THEMES.map((theme) => (
            <option key={theme} value={theme}>
              {THEME_LABELS[theme]}
            </option>
          ))}
        </SelectField>
        <p className="text-xs text-muted">Event times always show as 24-hour UTC.</p>
        {state.saved && <Alert severity="success">Preferences saved.</Alert>}
        <div>
          <SubmitButton>Save preferences</SubmitButton>
        </div>
      </form>
    </Panel>
  );
}
