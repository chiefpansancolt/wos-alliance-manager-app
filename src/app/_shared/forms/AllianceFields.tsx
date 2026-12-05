"use client";

import clsx from "clsx";
import { useTranslations } from "next-intl";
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
  /** Puts the name above the tag and state, for a narrow card. */
  stacked?: boolean;
  children?: React.ReactNode;
}

export function AllianceFields({
  prefix,
  title,
  state,
  defaults,
  showFields = true,
  readOnly,
  stacked,
  children,
}: AllianceFieldsProps) {
  const t = useTranslations("allianceFields");
  return (
    <Panel className="flex flex-col gap-3 p-4">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
        <h2 className="font-semibold">{title}</h2>
        {children}
      </div>
      {showFields && (
        <div className={clsx("flex flex-col gap-4", !stacked && "sm:flex-row")}>
          <Field
            name={`${prefix}Name`}
            label={t("name")}
            initialValue={defaults?.name}
            state={state}
            required
            readOnly={readOnly}
          />
          <div className={stacked ? "flex gap-4" : "contents"}>
            <Field
              name={`${prefix}Tag`}
              label={t("tag")}
              placeholder={t("tagPlaceholder")}
              initialValue={defaults?.tag}
              state={state}
              required
              readOnly={readOnly}
              className={stacked ? undefined : "sm:max-w-36"}
            />
            <Field
              name={`${prefix}ServerNumber`}
              numeric
              label={t("server")}
              placeholder={t("serverPlaceholder")}
              initialValue={defaults?.serverNumber}
              state={state}
              required
              readOnly={readOnly}
              className={stacked ? undefined : "sm:max-w-40"}
            />
          </div>
        </div>
      )}
    </Panel>
  );
}
