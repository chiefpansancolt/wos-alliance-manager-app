"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Drawer from "@mui/material/Drawer";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormLabel from "@mui/material/FormLabel";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import CloseIcon from "@mui/icons-material/Close";
import {
  ACCOUNT_TYPE_LABELS,
  ACCOUNT_TYPES,
  CHIEF_STATUSES,
  REGIONS,
  REGION_LABELS,
  R_LEVELS,
  STATUS_LABELS,
  furnaceOptions,
  parsePower,
} from "@/lib/chiefs/labels";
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
    <FormControl component="fieldset" variant="standard">
      <FormLabel component="legend" sx={{ fontSize: 13, fontWeight: 600, mb: 0.5 }}>
        {legend}
      </FormLabel>
      <FormGroup>
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            label={option.label}
            control={
              <Checkbox
                checked={selected.includes(option.value)}
                onChange={(event) =>
                  onChange(
                    event.target.checked
                      ? [...selected, option.value]
                      : selected.filter((value) => value !== option.value),
                  )
                }
              />
            }
          />
        ))}
      </FormGroup>
    </FormControl>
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
  return (
    <TextField
      select
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{ select: { native: true }, inputLabel: { shrink: true } }}
      sx={{ flex: 1 }}
    >
      <option value="">Any</option>
      {FURNACE_CHOICES.map((choice) => (
        <option key={choice.value} value={choice.value}>
          {choice.label}
        </option>
      ))}
    </TextField>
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
    const qs = rosterQueryString({ q: filters.q, ...next });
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
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: 2 }}>
        <Box component="h2" sx={{ m: 0, fontSize: 18 }}>
          Filters
        </Box>
        <IconButton aria-label="Close filters" onClick={onClose} sx={{ width: 44, height: 44 }}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 2,
          pb: 2,
          display: "flex",
          flexDirection: "column",
          gap: 2.5,
        }}
      >
        {showAllianceFilter && (
          <CheckboxGroup
            legend="Alliance"
            options={[
              { value: "main", label: "Main alliance" },
              { value: "farm", label: "Farm alliance" },
            ]}
            selected={alliance}
            onChange={setAlliance}
          />
        )}
        <CheckboxGroup
          legend="Account type"
          options={ACCOUNT_TYPES.map((value) => ({ value, label: ACCOUNT_TYPE_LABELS[value] }))}
          selected={accountType}
          onChange={setAccountType}
        />
        <CheckboxGroup
          legend="R level"
          options={R_LEVELS.map((value) => ({ value, label: value }))}
          selected={rLevel}
          onChange={setRLevel}
        />
        <CheckboxGroup
          legend="Status"
          options={CHIEF_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))}
          selected={status}
          onChange={setStatus}
        />
        <CheckboxGroup
          legend="Region"
          options={REGIONS.map((value) => ({ value, label: REGION_LABELS[value] }))}
          selected={region}
          onChange={setRegion}
        />
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <FormLabel component="legend" sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>
            Furnace level
          </FormLabel>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <FurnaceSelect label="From" value={furnaceFrom} onChange={setFurnaceFrom} />
            <FurnaceSelect label="To" value={furnaceTo} onChange={setFurnaceTo} />
          </Box>
        </Box>
        <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
          <FormLabel component="legend" sx={{ fontSize: 13, fontWeight: 600, mb: 1 }}>
            Power
          </FormLabel>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <TextField
              label="Min"
              placeholder="e.g. 100M"
              value={powerMin}
              onChange={(event) => setPowerMin(event.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              label="Max"
              placeholder="e.g. 500M"
              value={powerMax}
              onChange={(event) => setPowerMax(event.target.value)}
              sx={{ flex: 1 }}
            />
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: "flex", gap: 1, p: 2, borderTop: 1, borderColor: "divider" }}>
        <Button variant="contained" size="large" onClick={apply} sx={{ flex: 1 }}>
          Apply filters
        </Button>
        <Button variant="outlined" color="inherit" size="large" onClick={() => go({})}>
          Clear all
        </Button>
      </Box>
    </Box>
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
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: "min(100vw, 380px)" } } }}
    >
      <FiltersForm filters={filters} showAllianceFilter={showAllianceFilter} onClose={onClose} />
    </Drawer>
  );
}
