"use client";

import { useActionState, useState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState, type FormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Choice } from "@/app/_shared/ui/Choice";
import { Panel } from "@/app/_shared/ui/Panel";
import { saveAlliances } from "./actions";

export interface AllianceDefaults {
  name: string;
  tag: string;
  serverNumber: string;
}

interface AllianceFieldsProps {
  prefix: "main" | "farm";
  title: string;
  state: FormState;
  defaults?: AllianceDefaults;
  showFields?: boolean;
  children?: React.ReactNode;
}

function AllianceFields({
  prefix,
  title,
  state,
  defaults,
  showFields = true,
  children,
}: AllianceFieldsProps) {
  return (
    <Panel className="flex flex-col gap-3 p-4">
      <h2 className="font-semibold">{title}</h2>
      {children}
      {showFields && (
        <div className="flex flex-col gap-4 sm:flex-row">
          <Field
            name={`${prefix}Name`}
            label="Alliance name"
            initialValue={defaults?.name}
            state={state}
            required
          />
          <Field
            name={`${prefix}Tag`}
            label="Tag"
            placeholder="e.g. ABC"
            initialValue={defaults?.tag}
            state={state}
            required
            className="sm:max-w-36"
          />
          <Field
            name={`${prefix}ServerNumber`}
            numeric
            label="State / server"
            placeholder="Number"
            initialValue={defaults?.serverNumber}
            state={state}
            required
            className="sm:max-w-40"
          />
        </div>
      )}
    </Panel>
  );
}

export function AlliancesForm({
  main,
  farm,
}: {
  main?: AllianceDefaults;
  farm?: AllianceDefaults;
}) {
  const [state, formAction] = useActionState(saveAlliances, initialFormState);
  const [trackFarm, setTrackFarm] = useState(
    farm !== undefined || state.values?.trackFarm === "on",
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <AllianceFields prefix="main" title="Main alliance" state={state} defaults={main} />
      <AllianceFields
        prefix="farm"
        title="Farm alliance (optional)"
        state={state}
        defaults={farm}
        showFields={trackFarm}
      >
        <Choice
          type="checkbox"
          name="trackFarm"
          label="Also track a farm alliance"
          checked={trackFarm}
          onChange={(event) => setTrackFarm(event.target.checked)}
        />
      </AllianceFields>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <FormFooter backHref="/setup/admin">
        <SubmitButton>Continue</SubmitButton>
      </FormFooter>
    </form>
  );
}
