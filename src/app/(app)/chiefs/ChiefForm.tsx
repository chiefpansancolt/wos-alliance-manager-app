"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Field, SelectField } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { LinkButton } from "@/app/_shared/ui/Button";
import { Choice, ChoiceGroup } from "@/app/_shared/ui/Choice";
import { Panel } from "@/app/_shared/ui/Panel";
import { CHIEF_STATUSES, R_LEVELS, furnaceOptions } from "@/lib/chiefs/labels";
import { TIME_ZONES, timeZoneLabel } from "@/lib/timeZones";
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
  const t = useTranslations("chiefs.form");
  const labels = useTranslations("labels");
  const common = useTranslations("common");
  const locale = useLocale();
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
            label={t("name")}
            placeholder={t("namePlaceholder")}
            initialValue={initial.name}
            state={state}
            required
          />
          <Field
            name="gameId"
            label={t("gameId")}
            placeholder={t("gameIdPlaceholder")}
            numeric
            initialValue={initial.gameId}
            state={state}
            helperText={t("gameIdHelp")}
            required
          />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField
            name="rLevel"
            label={t("rLevel")}
            initialValue={initial.rLevel}
            state={state}
            helperText={t("rLevelHelp")}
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
            label={t("furnace")}
            initialValue={initial.furnaceLevel}
            state={state}
            helperText={t("furnaceHelp")}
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
            label={t("power")}
            placeholder={t("powerPlaceholder")}
            numeric
            initialValue={initial.power}
            state={state}
            helperText={t("powerHelp")}
            required
          />
          <SelectField
            name="region"
            label={t("region")}
            initialValue={initial.region}
            state={state}
            required
          >
            {TIME_ZONES.map((region) => (
              <option key={region} value={region}>
                {timeZoneLabel(region, locale)}
              </option>
            ))}
          </SelectField>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row">
          <ChoiceGroup
            legend={t("alliance")}
            row
            error={state.fieldErrors?.alliance}
            className="flex-1"
          >
            <Choice
              type="radio"
              name="alliance"
              value="main"
              label={labels("scope.main")}
              checked={alliance === "main"}
              onChange={() => setAlliance("main")}
            />
            {showFarmAlliance && (
              <Choice
                type="radio"
                name="alliance"
                value="farm"
                label={labels("scope.farm")}
                checked={alliance === "farm"}
                onChange={() => setAlliance("farm")}
              />
            )}
          </ChoiceGroup>
          <ChoiceGroup
            legend={t("accountType")}
            row
            error={state.fieldErrors?.accountType}
            className="flex-1"
          >
            <Choice
              type="radio"
              name="accountType"
              value="main"
              label={labels("accountType.main")}
              checked={accountType === "main"}
              onChange={() => setAccountType("main")}
            />
            <Choice
              type="radio"
              name="accountType"
              value="farm"
              label={labels("accountType.farm")}
              checked={accountType === "farm"}
              onChange={() => setAccountType("farm")}
            />
          </ChoiceGroup>
        </div>
        {accountType === "farm" && (
          <SelectField
            name="mainChiefId"
            label={t("linkedMain")}
            initialValue={initial.mainChiefId}
            state={state}
            helperText={t("linkedMainHelp")}
            required
          >
            <option value="">{t("selectMain")}</option>
            {mains.map((main) => (
              <option key={main.id} value={main.id}>
                {main.name}
              </option>
            ))}
          </SelectField>
        )}
        <SelectField
          name="status"
          label={t("status")}
          initialValue={initial.status}
          state={state}
          helperText={t("statusHelp")}
          required
        >
          {CHIEF_STATUSES.map((status) => (
            <option key={status} value={status}>
              {labels(`status.${status}`)}
            </option>
          ))}
        </SelectField>
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <div className="flex flex-wrap gap-2 border-t border-line pt-4">
          <SubmitButton>{t("save")}</SubmitButton>
          <LinkButton href={cancelHref}>{common("cancel")}</LinkButton>
          <div className="flex-1" />
          {removeSlot}
        </div>
      </form>

      <div className="min-w-0 flex-[1_1_280px]">
        <Panel className="p-5">
          {mode === "create" ? (
            <>
              <p className="text-[13px] font-semibold">{t("addingFarmTitle")}</p>
              <p className="mt-2 text-sm text-muted">{t("addingFarmBody")}</p>
            </>
          ) : (
            initial.accountType === "main" && (
              <>
                <p className="text-[13px] font-semibold">{t("linkedFarmsTitle")}</p>
                {farmAccounts && farmAccounts.length > 0 ? (
                  <ul className="my-3 list-disc ps-5 text-sm leading-7">
                    {farmAccounts.map((farm) => (
                      <li key={farm.id}>
                        {t("farmEntry", {
                          name: farm.name,
                          alliance: labels(`scope.${farm.alliance}`),
                        })}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="my-3 text-sm text-muted">{t("noFarms")}</p>
                )}
                <LinkButton href={`/chiefs/new?main=${chiefId}`}>{t("addFarm")}</LinkButton>
              </>
            )
          )}
        </Panel>
      </div>
    </div>
  );
}
