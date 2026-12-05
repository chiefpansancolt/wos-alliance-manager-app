"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { SelectField, TextAreaField } from "@/app/_shared/forms/Field";
import { FormFooter } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button, LinkButton } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { importChiefs, type ImportState } from "../actions";

const EXAMPLE_LINES = "Frosty,123456789\nKnight,987654321";

function IntentButton({
  intent,
  variant,
  children,
}: {
  intent: "check" | "import";
  variant: "primary" | "outline";
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" name="intent" value={intent} variant={variant} disabled={pending}>
      {children}
    </Button>
  );
}

function Result({ state }: { state: ImportState }) {
  const t = useTranslations("chiefs.import");
  if (state.problems) {
    return (
      <Alert severity="error">
        <p className="font-semibold">{t("fixLines")}</p>
        <ul className="mt-1 list-disc ps-5">
          {state.problems.map((problem) => (
            <li key={problem.line}>{t(`problem.${problem.kind}`, { line: problem.line })}</li>
          ))}
        </ul>
      </Alert>
    );
  }
  if (!state.counts) return null;
  const { fresh, onRoster, repeated } = state.counts;
  return (
    <Alert severity={state.imported ? "success" : "info"}>
      <p>{t(state.imported ? "imported" : "ready", { count: fresh })}</p>
      {onRoster > 0 && <p>{t("onRoster", { count: onRoster })}</p>}
      {repeated > 0 && <p>{t("repeated", { count: repeated })}</p>}
      {state.imported && <p>{t("nextStep")}</p>}
    </Alert>
  );
}

export function ImportForm({
  hasFarmAlliance,
  defaultAlliance,
}: {
  hasFarmAlliance: boolean;
  defaultAlliance: "main" | "farm";
}) {
  const t = useTranslations("chiefs.import");
  const labels = useTranslations("labels.scope");
  const form = useTranslations("chiefs.form");
  const pages = useTranslations("chiefs.pages");
  const [state, formAction] = useActionState<ImportState, FormData>(importChiefs, initialFormState);

  if (state.imported) {
    return (
      <Panel className="flex flex-col gap-4 p-5">
        <Result state={state} />
        <div>
          <LinkButton href="/chiefs" variant="primary">
            {pages("backToChiefs")}
          </LinkButton>
        </div>
      </Panel>
    );
  }

  return (
    <Panel className="p-5">
      <form action={formAction} noValidate className="flex flex-col gap-4">
        <TextAreaField
          name="text"
          label={t("textLabel")}
          helperText={t("textHelp")}
          placeholder={EXAMPLE_LINES}
          rows={12}
          state={state}
          required
        />
        {hasFarmAlliance ? (
          <SelectField
            name="alliance"
            label={form("alliance")}
            initialValue={defaultAlliance}
            state={state}
            className="max-w-xs"
          >
            <option value="main">{labels("main")}</option>
            <option value="farm">{labels("farm")}</option>
          </SelectField>
        ) : (
          <input type="hidden" name="alliance" value="main" />
        )}
        <Result state={state} />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <FormFooter backHref="/chiefs">
          <IntentButton intent="check" variant="outline">
            {t("check")}
          </IntentButton>
          <IntentButton intent="import" variant="primary">
            {t("import")}
          </IntentButton>
        </FormFooter>
      </form>
    </Panel>
  );
}
