"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("settings.alliances");
  const labels = useTranslations("labels.scope");
  const [state, formAction] = useActionState(saveAlliancesSettings, initialFormState);
  const [trackFarm, setTrackFarm] = useState(
    farm !== undefined || state.values?.trackFarm === "on",
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <AllianceFields
          prefix="main"
          title={labels("main")}
          state={state}
          defaults={main}
          readOnly={!canEdit}
          stacked
        />
        <AllianceFields
          prefix="farm"
          title={labels("farm")}
          state={state}
          defaults={farm}
          showFields={trackFarm}
          readOnly={!canEdit}
          stacked
        >
          <Choice
            type="checkbox"
            name="trackFarm"
            label={t("trackFarm")}
            checked={trackFarm}
            disabled={!canEdit}
            onChange={(event) => setTrackFarm(event.target.checked)}
          />
        </AllianceFields>
      </div>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      {state.saved && <Alert severity="success">{t("saved")}</Alert>}
      {canEdit ? (
        <div>
          <SubmitButton>{t("save")}</SubmitButton>
        </div>
      ) : (
        <p className="text-sm text-muted">{t("adminOnly")}</p>
      )}
    </form>
  );
}
