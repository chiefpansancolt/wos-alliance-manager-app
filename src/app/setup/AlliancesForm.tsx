"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { AllianceFields, type AllianceDefaults } from "@/app/_shared/forms/AllianceFields";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Choice } from "@/app/_shared/ui/Choice";
import { saveAlliances } from "./actions";

export function AlliancesForm({
  main,
  farm,
}: {
  main?: AllianceDefaults;
  farm?: AllianceDefaults;
}) {
  const t = useTranslations("setup.alliances");
  const [state, formAction] = useActionState(saveAlliances, initialFormState);
  const [trackFarm, setTrackFarm] = useState(
    farm !== undefined || state.values?.trackFarm === "on",
  );

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <AllianceFields prefix="main" title={t("main")} state={state} defaults={main} />
      <AllianceFields
        prefix="farm"
        title={t("farm")}
        state={state}
        defaults={farm}
        showFields={trackFarm}
      >
        <Choice
          type="checkbox"
          name="trackFarm"
          label={t("trackFarm")}
          checked={trackFarm}
          onChange={(event) => setTrackFarm(event.target.checked)}
        />
      </AllianceFields>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <FormFooter backHref="/setup/admin">
        <SubmitButton>{t("continue")}</SubmitButton>
      </FormFooter>
    </form>
  );
}
