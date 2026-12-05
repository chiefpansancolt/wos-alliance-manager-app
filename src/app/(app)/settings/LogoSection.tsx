"use client";

import { useActionState, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Brand } from "@/app/_shared/Brand";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { MAX_LOGO_BYTES } from "@/lib/logo";
import { removeLogo, uploadLogo } from "./actions";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/svg+xml"];

export function LogoSection({
  canEdit,
  logoVersion,
}: {
  canEdit: boolean;
  logoVersion: number | null;
}) {
  const t = useTranslations("settings.logo");
  const v = useTranslations("validation");
  const [uploadState, uploadAction] = useActionState(uploadLogo, initialFormState);
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function choose(file: File | undefined) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileError(null);
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) return setFileError(v("logoType"));
    if (file.size > MAX_LOGO_BYTES) return setFileError(v("logoTooBig"));
    setPreviewUrl(URL.createObjectURL(file));
  }

  function onDrop(event: React.DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file && inputRef.current) {
      const transfer = new DataTransfer();
      transfer.items.add(file);
      inputRef.current.files = transfer.files;
      choose(file);
    }
  }

  const error = fileError ?? uploadState.error;

  return (
    <Panel as="section" className="flex flex-col gap-4 p-5">
      <div>
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <p className="text-sm text-muted">{t("hint")}</p>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted">{t("preview")}</p>
        <div className="inline-flex rounded-md bg-navy px-4 py-3">
          <Brand logoVersion={logoVersion} logoSrc={previewUrl} />
        </div>
      </div>
      {canEdit ? (
        <>
          <form action={uploadAction} className="flex flex-col gap-3">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center ${dragging ? "border-primary bg-subtle" : "border-field"}`}
            >
              <p className="font-semibold">{t("dropTitle")}</p>
              <p className="text-sm text-muted">{t("orChoose")}</p>
              <p className="text-xs text-muted">{t("formats")}</p>
              <input
                ref={inputRef}
                type="file"
                name="logo"
                accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                aria-label={t("inputAria")}
                className="sr-only"
                onChange={(event) => choose(event.target.files?.[0])}
              />
            </div>
            {error && <Alert severity="error">{error}</Alert>}
            {uploadState.saved && !error && <Alert severity="success">{t("saved")}</Alert>}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => inputRef.current?.click()}>{t("upload")}</Button>
              <SubmitButton disabled={previewUrl === null}>{t("save")}</SubmitButton>
            </div>
          </form>
          {logoVersion !== null && (
            <form action={removeLogo}>
              <SubmitButton variant="danger">{t("remove")}</SubmitButton>
            </form>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">{t("adminOnly")}</p>
      )}
    </Panel>
  );
}
