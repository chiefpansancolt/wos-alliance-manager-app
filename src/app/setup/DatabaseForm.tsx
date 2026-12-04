"use client";

import { useActionState } from "react";
import clsx from "clsx";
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

const PROBLEM_MESSAGES: Record<Exclude<DatabaseStatus, "ready">, string> = {
  unreachable:
    "The server cannot reach Postgres. Check DATABASE_URL in the server settings, then reload this page.",
  "needs-migration":
    "Postgres is reachable but the tables do not exist yet. Run the database migrations, then reload this page.",
};

export function DatabaseForm({ status, publicUrl }: { status: DatabaseStatus; publicUrl: string }) {
  const [state, formAction] = useActionState(saveDatabase, initialFormState);
  const ready = status === "ready";

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <StatusRow
          label="Postgres database connection"
          ok={status !== "unreachable"}
          okLabel="Connected"
          failLabel="Not connected"
        />
        <StatusRow label="Tables created" ok={ready} okLabel="Done" failLabel="Not ready" />
      </div>
      {!ready && <Alert severity="error">{PROBLEM_MESSAGES[status]}</Alert>}
      <p className="text-sm text-muted">
        The database connection comes from the server settings, not from this page.
      </p>
      <Field
        name="publicUrl"
        type="url"
        label="Public address of this site"
        placeholder="https://your-domain"
        initialValue={publicUrl}
        state={state}
        helperText="Used for the sign-up links you send out."
        required
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <FormFooter>
        <SubmitButton disabled={!ready}>Continue</SubmitButton>
      </FormFooter>
    </form>
  );
}
