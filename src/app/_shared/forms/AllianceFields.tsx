"use client";

import { Field } from "@/app/_shared/forms/Field";
import type { FormState } from "@/app/_shared/forms/formState";
import { Panel } from "@/app/_shared/ui/Panel";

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
  readOnly?: boolean;
  children?: React.ReactNode;
}

export function AllianceFields({
  prefix,
  title,
  state,
  defaults,
  showFields = true,
  readOnly,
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
            readOnly={readOnly}
          />
          <Field
            name={`${prefix}Tag`}
            label="Tag"
            placeholder="e.g. ABC"
            initialValue={defaults?.tag}
            state={state}
            required
            readOnly={readOnly}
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
            readOnly={readOnly}
            className="sm:max-w-40"
          />
        </div>
      )}
    </Panel>
  );
}
