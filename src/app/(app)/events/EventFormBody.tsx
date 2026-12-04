"use client";

import { Field, SelectField } from "@/app/_shared/forms/Field";
import type { FormState } from "@/app/_shared/forms/formState";
import { EVENT_SCOPES, SCOPE_LABELS } from "@/lib/events/labels";
import { SlotEditor, type SlotRowValue } from "./SlotEditor";

export interface EventFormValues {
  name: string;
  scope: string;
  slots: SlotRowValue[];
}

export function EventFormBody({
  state,
  initial,
  hasFarmAlliance,
}: {
  state: FormState;
  initial: EventFormValues;
  hasFarmAlliance: boolean;
}) {
  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="name"
          label="Event name"
          placeholder="e.g. Bear Trap"
          initialValue={initial.name}
          state={state}
          required
        />
        {hasFarmAlliance ? (
          <SelectField
            name="scope"
            label="Applies to"
            initialValue={initial.scope}
            state={state}
            required
          >
            {EVENT_SCOPES.map((scope) => (
              <option key={scope} value={scope}>
                {SCOPE_LABELS[scope]}
              </option>
            ))}
          </SelectField>
        ) : (
          <input type="hidden" name="scope" value="main" />
        )}
      </div>
      <SlotEditor initial={initial.slots} error={state.fieldErrors?.slots} />
    </>
  );
}
