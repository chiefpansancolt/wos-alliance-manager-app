"use client";

import { useActionState, useState } from "react";
import { AllianceFields, type AllianceDefaults } from "@/app/_shared/forms/AllianceFields";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Choice } from "@/app/_shared/ui/Choice";
import { saveAlliancesSettings } from "./actions";

export function AlliancesSection({
  canEdit,
  main,
  farm,
}: {
  canEdit: boolean;
  main?: AllianceDefaults;
  farm?: AllianceDefaults;
}) {
  const [state, formAction] = useActionState(saveAlliancesSettings, initialFormState);
  const [trackFarm, setTrackFarm] = useState(
    farm !== undefined || state.values?.trackFarm === "on",
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <AllianceFields
          prefix="main"
          title="Main alliance"
          state={state}
          defaults={main}
          readOnly={!canEdit}
          stacked
        />
        <AllianceFields
          prefix="farm"
          title="Farm alliance"
          state={state}
          defaults={farm}
          showFields={trackFarm}
          readOnly={!canEdit}
          stacked
        >
          <Choice
            type="checkbox"
            name="trackFarm"
            label="Also track a farm alliance"
            checked={trackFarm}
            disabled={!canEdit}
            onChange={(event) => setTrackFarm(event.target.checked)}
          />
        </AllianceFields>
      </div>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      {state.saved && <Alert severity="success">Alliances saved.</Alert>}
      {canEdit ? (
        <div>
          <SubmitButton>Save alliances</SubmitButton>
        </div>
      ) : (
        <p className="text-sm text-muted">Only the site admin can change the alliances.</p>
      )}
    </form>
  );
}
