"use client";

import { useActionState, useState } from "react";
import { Field, SelectField } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { LinkButton } from "@/app/_shared/ui/Button";
import { Choice, ChoiceGroup } from "@/app/_shared/ui/Choice";
import { Panel } from "@/app/_shared/ui/Panel";
import {
  CHIEF_STATUSES,
  REGIONS,
  REGION_LABELS,
  R_LEVELS,
  STATUS_LABELS,
  furnaceOptions,
} from "@/lib/chiefs/labels";
import { createChief, updateChief } from "./actions";

export interface ChiefFormValues {
  name: string;
  gameId: string;
  rLevel: string;
  furnaceLevel: string;
  power: string;
  region: string;
  alliance: "main" | "farm";
  accountType: "main" | "farm";
  mainChiefId: string;
  status: string;
}

interface ChiefFormProps {
  mode: "create" | "edit";
  chiefId?: string;
  initial: ChiefFormValues;
  mains: { id: string; name: string }[];
  hasFarmAlliance: boolean;
  farmAccounts?: { id: string; name: string; alliance: "main" | "farm" }[];
  removeSlot?: React.ReactNode;
}

const FURNACE_CHOICES = furnaceOptions();

export function ChiefForm({
  mode,
  chiefId,
  initial,
  mains,
  hasFarmAlliance,
  farmAccounts,
  removeSlot,
}: ChiefFormProps) {
  const [state, formAction] = useActionState(
    mode === "create" ? createChief : updateChief,
    initialFormState,
  );
  const [alliance, setAlliance] = useState<string>(state.values?.alliance ?? initial.alliance);
  const [accountType, setAccountType] = useState<string>(
    state.values?.accountType ?? initial.accountType,
  );
  const cancelHref = chiefId ? `/chiefs/${chiefId}` : "/chiefs";
  const showFarmAlliance = hasFarmAlliance || initial.alliance === "farm";

  return (
    <div className="flex flex-wrap items-start gap-5">
      <form
        action={formAction}
        noValidate
        className="flex min-w-0 flex-[999_1_480px] flex-col gap-5 rounded-lg border border-line bg-surface p-5"
      >
        {chiefId && <input type="hidden" name="id" value={chiefId} />}
        <div className="flex flex-col gap-4 sm:flex-row">
          <Field
            name="name"
            label="Chief name"
            placeholder="In-game name"
            initialValue={initial.name}
            state={state}
            required
          />
          <Field
            name="gameId"
            label="Chief ID"
            placeholder="In-game player ID"
            numeric
            initialValue={initial.gameId}
            state={state}
            helperText="Numeric ID shown in the game profile"
            required
          />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField
            name="rLevel"
            label="R level"
            initialValue={initial.rLevel}
            state={state}
            helperText="Alliance rank"
            required
          >
            {R_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </SelectField>
          <SelectField
            name="furnaceLevel"
            label="Furnace level"
            initialValue={initial.furnaceLevel}
            state={state}
            helperText="1-30, then FC1-FC10"
            required
          >
            {FURNACE_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.label}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <Field
            name="power"
            label="Power level"
            placeholder="e.g. 120000000"
            numeric
            initialValue={initial.power}
            state={state}
            helperText="The full number, or a short form such as 312M"
            required
          />
          <SelectField
            name="region"
            label="Region"
            initialValue={initial.region}
            state={state}
            required
          >
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {REGION_LABELS[region]}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <ChoiceGroup legend="Alliance" row error={state.fieldErrors?.alliance} className="flex-1">
            <Choice
              type="radio"
              name="alliance"
              value="main"
              label="Main alliance"
              checked={alliance === "main"}
              onChange={() => setAlliance("main")}
            />
            {showFarmAlliance && (
              <Choice
                type="radio"
                name="alliance"
                value="farm"
                label="Farm alliance"
                checked={alliance === "farm"}
                onChange={() => setAlliance("farm")}
              />
            )}
          </ChoiceGroup>
          <ChoiceGroup
            legend="Account type"
            row
            error={state.fieldErrors?.accountType}
            className="flex-1"
          >
            <Choice
              type="radio"
              name="accountType"
              value="main"
              label="Main"
              checked={accountType === "main"}
              onChange={() => setAccountType("main")}
            />
            <Choice
              type="radio"
              name="accountType"
              value="farm"
              label="Farm"
              checked={accountType === "farm"}
              onChange={() => setAccountType("farm")}
            />
          </ChoiceGroup>
        </div>
        {accountType === "farm" && (
          <SelectField
            name="mainChiefId"
            label="Linked main account"
            initialValue={initial.mainChiefId}
            state={state}
            helperText="Required for a farm account. Shows on the roster as a link to the main."
            required
          >
            <option value="">Select main chief...</option>
            {mains.map((main) => (
              <option key={main.id} value={main.id}>
                {main.name}
              </option>
            ))}
          </SelectField>
        )}
        <SelectField
          name="status"
          label="Status"
          initialValue={initial.status}
          state={state}
          helperText="How active this chief is. Used to filter the roster."
          required
        >
          {CHIEF_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </SelectField>
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <SubmitButton>Save chief</SubmitButton>
          <LinkButton href={cancelHref}>Cancel</LinkButton>
          <div className="flex-1" />
          {removeSlot}
        </div>
      </form>

      <div className="min-w-0 flex-[1_1_280px]">
        <Panel className="p-5">
          {mode === "create" ? (
            <>
              <p className="text-[13px] font-semibold">Adding a farm account?</p>
              <p className="mt-2 text-sm text-muted">
                Set account type to Farm and pick its main. When type is Main, the linked main field
                is hidden.
              </p>
            </>
          ) : (
            initial.accountType === "main" && (
              <>
                <p className="text-[13px] font-semibold">Farm accounts linked to this chief</p>
                {farmAccounts && farmAccounts.length > 0 ? (
                  <ul className="my-3 list-disc pl-5 text-sm leading-7">
                    {farmAccounts.map((farm) => (
                      <li key={farm.id}>
                        {farm.name} ({farm.alliance === "main" ? "Main" : "Farm"} alliance)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="my-3 text-sm text-muted">No farm accounts linked yet.</p>
                )}
                <LinkButton href={`/chiefs/new?main=${chiefId}`}>+ Add farm account</LinkButton>
              </>
            )
          )}
        </Panel>
      </div>
    </div>
  );
}
