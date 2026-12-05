"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { INPUT_CLASS, LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import {
  STOCK_MESSAGE_MAX_LENGTH,
  STOCK_MESSAGE_TITLE_MAX_LENGTH,
  characterCount,
  clipToCharacters,
} from "@/lib/messages/limits";
import { saveStockMessage } from "./actions";

export interface StockMessageItem {
  id: string;
  title: string;
  body: string;
}

interface DialogProps {
  item: StockMessageItem | null;
  onClose: () => void;
  onDelete: (item: StockMessageItem) => void;
}

function MessageForm({ item, onClose, onDelete }: DialogProps) {
  const t = useTranslations("messages");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(saveStockMessage, initialFormState);
  const [body, setBody] = useState(state.values?.body ?? item?.body ?? "");
  const [editedAfter, setEditedAfter] = useState<typeof state | null>(null);
  const bodyError = editedAfter === state ? undefined : state.fieldErrors?.body;

  useEffect(() => {
    if (didSucceed(state)) onClose();
  }, [state, onClose]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="flex items-center justify-between">
        <h2 id="message-title" className="text-xl font-semibold">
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
        name="title"
        label={t("dialog.titleLabel")}
        placeholder={t("dialog.titlePlaceholder")}
        initialValue={item?.title}
        state={state}
        required
        maxLength={STOCK_MESSAGE_TITLE_MAX_LENGTH}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="message-body" className={LABEL_CLASS}>
          {t("dialog.bodyLabel")}
          <span aria-hidden="true"> *</span>
        </label>
        <textarea
          id="message-body"
          name="body"
          rows={6}
          value={body}
          aria-invalid={bodyError ? true : undefined}
          aria-describedby="message-body-note"
          onChange={(event) => {
            setBody(clipToCharacters(event.target.value, STOCK_MESSAGE_MAX_LENGTH));
            setEditedAfter(state);
          }}
          className={`${INPUT_CLASS} min-h-36 resize-y py-2.5`}
        />
        <p
          id="message-body-note"
          className={`flex justify-between gap-3 text-xs ${bodyError ? "text-danger" : "text-muted"}`}
        >
          <span>{bodyError ?? t("dialog.bodyHint", { max: STOCK_MESSAGE_MAX_LENGTH })}</span>
          <span className="tabular-nums">
            {t("counter", { count: characterCount(body), max: STOCK_MESSAGE_MAX_LENGTH })}
          </span>
        </p>
      </div>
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

export function MessageDialog(props: DialogProps & { open: boolean }) {
  const { open, ...rest } = props;
  return (
    <Dialog open={open} onClose={rest.onClose} labelledBy="message-title" size="lg">
      <MessageForm key={rest.item?.id ?? "new"} {...rest} />
    </Dialog>
  );
}
