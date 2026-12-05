"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button, TextLink } from "@/app/_shared/ui/Button";
import { Choice } from "@/app/_shared/ui/Choice";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { Panel } from "@/app/_shared/ui/Panel";
import { setChiefResponsibilities } from "../responsibilities/actions";

export interface ChiefResponsibility {
  id: string;
  name: string;
  description: string;
  assigned: boolean;
}

function AssignmentsForm({
  chiefId,
  chiefName,
  items,
  onClose,
}: {
  chiefId: string;
  chiefName: string;
  items: ChiefResponsibility[];
  onClose: () => void;
}) {
  const t = useTranslations("chiefs.responsibilities");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(setChiefResponsibilities, initialFormState);
  useEffect(() => {
    if (didSucceed(state)) onClose();
  }, [state, onClose]);

  return (
    <form action={formAction} className="flex flex-col gap-4 p-6">
      <input type="hidden" name="chiefId" value={chiefId} />
      <h2 id="chief-responsibilities-title" className="text-xl font-semibold">
        {t("dialogTitle", { name: chiefName })}
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted">
          {t.rich("none", {
            link: (chunks) => <TextLink href="/responsibilities">{chunks}</TextLink>,
          })}
        </p>
      ) : (
        <div className="max-h-72 overflow-y-auto">
          {items.map((item) => (
            <Choice
              key={item.id}
              type="checkbox"
              name="responsibilityId"
              value={item.id}
              defaultChecked={item.assigned}
              label={item.name}
            />
          ))}
        </div>
      )}
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton disabled={items.length === 0}>{common("save")}</SubmitButton>
      </div>
    </form>
  );
}

export function ChiefResponsibilities({
  chiefId,
  chiefName,
  items,
}: {
  chiefId: string;
  chiefName: string;
  items: ChiefResponsibility[];
}) {
  const t = useTranslations("chiefs.responsibilities");
  const [open, setOpen] = useState(false);
  const assigned = items.filter((item) => item.assigned);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <Button onClick={() => setOpen(true)}>{t("editAssignments")}</Button>
      </div>
      {assigned.length === 0 ? (
        <p className="text-muted">{t("noneAssigned")}</p>
      ) : (
        <Panel as="ul" className="m-0 list-none p-0">
          {assigned.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-1 border-line p-4 not-first:border-t sm:flex-row sm:gap-6"
            >
              <span className="font-semibold sm:w-60 sm:flex-none">{item.name}</span>
              <span className="text-muted">{item.description}</span>
            </li>
          ))}
        </Panel>
      )}
      <p className="text-xs text-muted">{t("leadersOnly")}</p>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="chief-responsibilities-title">
        <AssignmentsForm
          chiefId={chiefId}
          chiefName={chiefName}
          items={items}
          onClose={() => setOpen(false)}
        />
      </Dialog>
    </section>
  );
}
