"use client";

import { useActionState } from "react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Chip } from "@/app/_shared/ui/Chip";
import type { DatabaseStatus } from "@/lib/setup/state";
import { saveDatabase } from "./actions";

interface StatusRowProps {
  label: string;
  ok: boolean;
  okLabel: string;
  failLabel: string;
}

function StatusRow({ label, ok, okLabel, failLabel }: StatusRowProps) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-line px-4 py-2.5">
      <span>{label}</span>
      <Chip
        className={clsx(
          ok
            ? "border-primary bg-primary text-on-primary"
            : "border-danger bg-danger text-on-danger",
        )}
      >
        {ok ? okLabel : failLabel}
      </Chip>
    </div>
  );
}

const PROBLEM_KEYS = {
  unreachable: "unreachable",
  "needs-migration": "needsMigration",
} as const;

export function DatabaseForm({ status, publicUrl }: { status: DatabaseStatus; publicUrl: string }) {
  const t = useTranslations("setup.database");
  const [state, formAction] = useActionState(saveDatabase, initialFormState);
  const ready = status === "ready";

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <StatusRow
          label={t("connection")}
          ok={status !== "unreachable"}
          okLabel={t("connected")}
          failLabel={t("notConnected")}
        />
        <StatusRow label={t("tables")} ok={ready} okLabel={t("done")} failLabel={t("notReady")} />
      </div>
      {!ready && <Alert severity="error">{t(PROBLEM_KEYS[status])}</Alert>}
      <p className="text-sm text-muted">{t("fromSettings")}</p>
      <Field
        name="publicUrl"
        type="url"
        label={t("publicUrl")}
        placeholder={t("publicUrlPlaceholder")}
        initialValue={publicUrl}
        state={state}
        helperText={t("publicUrlHelp")}
        required
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <FormFooter>
        <SubmitButton disabled={!ready}>{t("continue")}</SubmitButton>
      </FormFooter>
    </form>
  );
}
