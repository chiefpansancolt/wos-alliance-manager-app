"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/app/_shared/ui/Button";
import { Choice, ChoiceGroup } from "@/app/_shared/ui/Choice";
import { SideSheet } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { INPUT_CLASS, LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import {
  ACCOUNT_TYPES,
  CHIEF_STATUSES,
  R_LEVELS,
  furnaceOptions,
  parsePower,
} from "@/lib/chiefs/labels";
import { TIME_ZONES, timeZoneLabel } from "@/lib/timeZones";
import { rosterQueryString, type RosterFilters } from "@/lib/chiefs/rosterQuery";

interface Option {
  value: string;
  label: string;
}

function CheckboxGroup({
  legend,
  options,
  selected,
  onChange,
}: {
  legend: string;
  options: Option[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  return (
    <ChoiceGroup legend={legend}>
      {options.map((option) => (
        <Choice
          key={option.value}
          type="checkbox"
          label={option.label}
          checked={selected.includes(option.value)}
          onChange={(event) =>
            onChange(
              event.target.checked
                ? [...selected, option.value]
                : selected.filter((value) => value !== option.value),
            )
          }
        />
      ))}
    </ChoiceGroup>
  );
}

const FURNACE_CHOICES = furnaceOptions().reverse();

function FurnaceSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations("chiefs.filters");
  return (
    <label className="flex flex-1 flex-col gap-1.5">
      <span className="text-xs text-muted">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      >
        <option value="">{t("any")}</option>
        {FURNACE_CHOICES.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function PowerInput({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-1 flex-col gap-1.5">
      <span className="text-xs text-muted">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={INPUT_CLASS}
      />
    </label>
  );
}

function FiltersForm({
  filters,
  showAllianceFilter,
  onClose,
}: {
  filters: RosterFilters;
  showAllianceFilter: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("chiefs.filters");
  const labels = useTranslations("labels");
  const locale = useLocale();
  const router = useRouter();
  const [alliance, setAlliance] = useState<string[]>(filters.alliance);
  const [accountType, setAccountType] = useState<string[]>(filters.accountType);
  const [rLevel, setRLevel] = useState<string[]>(filters.rLevel);
  const [status, setStatus] = useState<string[]>(filters.status);
  const [region, setRegion] = useState<string[]>(filters.region);
  const [furnaceFrom, setFurnaceFrom] = useState(String(filters.furnaceFrom ?? ""));
  const [furnaceTo, setFurnaceTo] = useState(String(filters.furnaceTo ?? ""));
  const [powerMin, setPowerMin] = useState(String(filters.powerMin ?? ""));
  const [powerMax, setPowerMax] = useState(String(filters.powerMax ?? ""));

  function go(next: Partial<RosterFilters>) {
    const qs = rosterQueryString({ q: filters.q, sort: filters.sort, dir: filters.dir, ...next });
    router.push(qs ? `/chiefs?${qs}` : "/chiefs");
    onClose();
  }

  function apply() {
    go({
      alliance: alliance as RosterFilters["alliance"],
      accountType: accountType as RosterFilters["accountType"],
      rLevel: rLevel as RosterFilters["rLevel"],
      status: status as RosterFilters["status"],
      region: region as RosterFilters["region"],
      furnaceFrom: furnaceFrom ? Number(furnaceFrom) : undefined,
      furnaceTo: furnaceTo ? Number(furnaceTo) : undefined,
      powerMin: parsePower(powerMin) ?? undefined,
      powerMax: parsePower(powerMax) ?? undefined,
    });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-4">
        <h2 id="filters-title" className="text-lg font-semibold">
          {t("title")}
        </h2>
        <button
          type="button"
          aria-label={t("close")}
          onClick={onClose}
          className="flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary"
        >
          <CloseIcon />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4">
        {showAllianceFilter && (
          <CheckboxGroup
            legend={t("alliance")}
            options={[
              { value: "main", label: labels("scope.main") },
              { value: "farm", label: labels("scope.farm") },
            ]}
            selected={alliance}
            onChange={setAlliance}
          />
        )}
        <CheckboxGroup
          legend={t("accountType")}
          options={ACCOUNT_TYPES.map((value) => ({
            value,
            label: labels(`accountType.${value}`),
          }))}
          selected={accountType}
          onChange={setAccountType}
        />
        <CheckboxGroup
          legend={t("rLevel")}
          options={R_LEVELS.map((value) => ({ value, label: value }))}
          selected={rLevel}
          onChange={setRLevel}
        />
        <CheckboxGroup
          legend={t("status")}
          options={CHIEF_STATUSES.map((value) => ({ value, label: labels(`status.${value}`) }))}
          selected={status}
          onChange={setStatus}
        />
        <CheckboxGroup
          legend={t("region")}
          options={TIME_ZONES.map((value) => ({ value, label: timeZoneLabel(value, locale) }))}
          selected={region}
          onChange={setRegion}
        />
        <fieldset className="m-0 border-0 p-0">
          <legend className={`${LABEL_CLASS} mb-2 p-0`}>{t("furnaceLevel")}</legend>
          <div className="flex gap-3">
            <FurnaceSelect label={t("from")} value={furnaceFrom} onChange={setFurnaceFrom} />
            <FurnaceSelect label={t("to")} value={furnaceTo} onChange={setFurnaceTo} />
          </div>
        </fieldset>
        <fieldset className="m-0 border-0 p-0">
          <legend className={`${LABEL_CLASS} mb-2 p-0`}>{t("power")}</legend>
          <div className="flex gap-3">
            <PowerInput
              label={t("min")}
              placeholder={t("minPlaceholder")}
              value={powerMin}
              onChange={setPowerMin}
            />
            <PowerInput
              label={t("max")}
              placeholder={t("maxPlaceholder")}
              value={powerMax}
              onChange={setPowerMax}
            />
          </div>
        </fieldset>
      </div>
      <div className="flex gap-2 border-t border-line p-4">
        <Button variant="primary" onClick={apply} className="flex-1">
          {t("apply")}
        </Button>
        <Button onClick={() => go({})}>{t("clearAll")}</Button>
      </div>
    </div>
  );
}

export function FiltersDrawer({
  open,
  onClose,
  filters,
  showAllianceFilter,
}: {
  open: boolean;
  onClose: () => void;
  filters: RosterFilters;
  showAllianceFilter: boolean;
}) {
  return (
    <SideSheet
      side="end"
      open={open}
      onClose={onClose}
      labelledBy="filters-title"
      className="w-[min(100vw,380px)] bg-surface"
    >
      <FiltersForm filters={filters} showAllianceFilter={showAllianceFilter} onClose={onClose} />
    </SideSheet>
  );
}
