"use client";

import { useActionState, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import Paper from "@mui/material/Paper";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState, type FormState } from "@/app/_shared/forms/formState";
import { LinkButton } from "@/app/_shared/Links";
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
const SELECT_PROPS = { select: { native: true }, inputLabel: { shrink: true } } as const;

function RadioField({
  legend,
  name,
  value,
  onChange,
  options,
  state,
}: {
  legend: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  state: FormState;
}) {
  const error = state.fieldErrors?.[name];
  return (
    <FormControl error={Boolean(error)}>
      <FormLabel id={`${name}-label`} sx={{ fontSize: 13, fontWeight: 600 }}>
        {legend}
      </FormLabel>
      <RadioGroup
        row
        aria-labelledby={`${name}-label`}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            control={<Radio />}
            label={option.label}
          />
        ))}
      </RadioGroup>
      {error && <FormHelperText>{error}</FormHelperText>}
    </FormControl>
  );
}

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
  const allianceOptions = [
    { value: "main", label: "Main alliance" },
    ...(hasFarmAlliance || initial.alliance === "farm"
      ? [{ value: "farm", label: "Farm alliance" }]
      : []),
  ];

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.5, alignItems: "flex-start" }}>
      <Paper
        component="form"
        action={formAction}
        noValidate
        variant="outlined"
        sx={{ p: 2.5, flex: "999 1 480px", minWidth: 0 }}
      >
        <Stack spacing={2.25}>
          {chiefId && <input type="hidden" name="id" value={chiefId} />}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <Field
              name="rLevel"
              label="R level"
              select
              slotProps={SELECT_PROPS}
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
            </Field>
            <Field
              name="furnaceLevel"
              label="Furnace level"
              select
              slotProps={SELECT_PROPS}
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
            </Field>
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
            <Field
              name="region"
              label="Region"
              select
              slotProps={SELECT_PROPS}
              initialValue={initial.region}
              state={state}
              required
            >
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {REGION_LABELS[region]}
                </option>
              ))}
            </Field>
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <RadioField
              legend="Alliance"
              name="alliance"
              value={alliance}
              onChange={setAlliance}
              options={allianceOptions}
              state={state}
            />
            <RadioField
              legend="Account type"
              name="accountType"
              value={accountType}
              onChange={setAccountType}
              options={[
                { value: "main", label: "Main" },
                { value: "farm", label: "Farm" },
              ]}
              state={state}
            />
          </Stack>
          {accountType === "farm" && (
            <Field
              name="mainChiefId"
              label="Linked main account"
              select
              slotProps={SELECT_PROPS}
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
            </Field>
          )}
          <Field
            name="status"
            label="Status"
            select
            slotProps={SELECT_PROPS}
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
          </Field>
          {state.error && <Alert severity="error">{state.error}</Alert>}
          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
              borderTop: 1,
              borderColor: "divider",
              pt: 2,
            }}
          >
            <SubmitButton>Save chief</SubmitButton>
            <LinkButton href={cancelHref} variant="outlined" color="inherit" size="large">
              Cancel
            </LinkButton>
            <Box sx={{ flex: 1 }} />
            {removeSlot}
          </Box>
        </Stack>
      </Paper>

      <Box sx={{ flex: "1 1 280px", minWidth: 0 }}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          {mode === "create" ? (
            <>
              <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Adding a farm account?</Typography>
              <Typography sx={{ fontSize: 14, mt: 1 }} color="text.secondary">
                Set account type to Farm and pick its main. When type is Main, the linked main field
                is hidden.
              </Typography>
            </>
          ) : (
            initial.accountType === "main" && (
              <>
                <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
                  Farm accounts linked to this chief
                </Typography>
                {farmAccounts && farmAccounts.length > 0 ? (
                  <Box component="ul" sx={{ my: 1.25, pl: 2.25, fontSize: 14, lineHeight: 1.8 }}>
                    {farmAccounts.map((farm) => (
                      <li key={farm.id}>
                        {farm.name} ({farm.alliance === "main" ? "Main" : "Farm"} alliance)
                      </li>
                    ))}
                  </Box>
                ) : (
                  <Typography sx={{ fontSize: 14, my: 1.25 }} color="text.secondary">
                    No farm accounts linked yet.
                  </Typography>
                )}
                <LinkButton
                  href={`/chiefs/new?main=${chiefId}`}
                  variant="outlined"
                  color="inherit"
                  size="large"
                >
                  + Add farm account
                </LinkButton>
              </>
            )
          )}
        </Paper>
      </Box>
    </Box>
  );
}
