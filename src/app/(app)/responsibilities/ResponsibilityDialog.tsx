"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Field, TextAreaField } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Choice } from "@/app/_shared/ui/Choice";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import { RLevelChip } from "../chiefs/chips";
import { saveResponsibility } from "./actions";

export interface Leader {
  id: string;
  name: string;
  rLevel: string;
}

export interface ResponsibilityItem {
  id: string;
  name: string;
  description: string;
  leaders: Leader[];
}

interface DialogProps {
  item: ResponsibilityItem | null;
  leaders: Leader[];
  onClose: () => void;
  onDelete: (item: ResponsibilityItem) => void;
}

function ResponsibilityForm({ item, leaders, onClose, onDelete }: DialogProps) {
  const t = useTranslations("responsibilities");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(saveResponsibility, initialFormState);
  useEffect(() => {
    if (didSucceed(state)) onClose();
  }, [state, onClose]);
  const assigned = new Set(item?.leaders.map((leader) => leader.id));

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="flex items-center justify-between">
        <h2 id="responsibility-title" className="text-xl font-semibold">
          {item ? t("dialog.editTitle") : t("dialog.addTitle")}
        </h2>
        <button
          type="button"
          aria-label={common("close")}
          onClick={onClose}
          className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-line hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <Field
        name="name"
        label={t("dialog.name")}
        placeholder={t("dialog.namePlaceholder")}
        initialValue={item?.name}
        state={state}
        required
      />
      <TextAreaField
        name="description"
        label={t("dialog.description")}
        initialValue={item?.description}
        state={state}
      />
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className={`${LABEL_CLASS} mb-0.5 p-0`}>{t("dialog.assignedLeaders")}</legend>
        <p className="mb-1 text-xs text-muted">{t("dialog.leadersOnly")}</p>
        {leaders.length === 0 ? (
          <p className="text-sm text-muted">{t("noLeaders")}</p>
        ) : (
          <div className="max-h-64 overflow-y-auto">
            {leaders.map((leader) => (
              <Choice
                key={leader.id}
                type="checkbox"
                name="chiefId"
                value={leader.id}
                defaultChecked={assigned.has(leader.id)}
                label={
                  <span className="flex items-center gap-2.5">
                    {leader.name} <RLevelChip level={leader.rLevel} />
                  </span>
                }
              />
            ))}
          </div>
        )}
      </fieldset>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
        {item && (
          <Button variant="danger" onClick={() => onDelete(item)}>
            {common("delete")}
          </Button>
        )}
        <span className="flex-1" />
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton>{common("save")}</SubmitButton>
      </div>
    </form>
  );
}

export function ResponsibilityDialog(props: DialogProps & { open: boolean }) {
  const { open, ...rest } = props;
  return (
    <Dialog open={open} onClose={rest.onClose} labelledBy="responsibility-title" size="lg">
      <ResponsibilityForm {...rest} />
    </Dialog>
  );
}
