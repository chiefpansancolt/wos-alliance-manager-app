"use client";

import { useActionState, useRef, useState } from "react";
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
    if (!ACCEPTED_TYPES.includes(file.type)) return setFileError("Use a PNG, JPG, or SVG image.");
    if (file.size > MAX_LOGO_BYTES) return setFileError("The image is larger than 1 MB.");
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
        <h2 className="text-lg font-semibold">Site logo</h2>
        <p className="text-sm text-muted">
          Shown in the top left of every page. Leave it empty to use the default mark.
        </p>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-semibold text-muted">PREVIEW</p>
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
              <p className="font-semibold">Drop an image here</p>
              <p className="text-sm text-muted">or choose a file</p>
              <p className="text-xs text-muted">PNG, JPG or SVG. Square works best, up to 1 MB.</p>
              <input
                ref={inputRef}
                type="file"
                name="logo"
                accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
                aria-label="Logo image"
                className="sr-only"
                onChange={(event) => choose(event.target.files?.[0])}
              />
            </div>
            {error && <Alert severity="error">{error}</Alert>}
            {uploadState.saved && !error && <Alert severity="success">Logo saved.</Alert>}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => inputRef.current?.click()}>Upload image</Button>
              <SubmitButton disabled={previewUrl === null}>Save logo</SubmitButton>
            </div>
          </form>
          {logoVersion !== null && (
            <form action={removeLogo}>
              <SubmitButton variant="danger">Remove logo</SubmitButton>
            </form>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">Only the site admin can change the logo.</p>
      )}
    </Panel>
  );
}
