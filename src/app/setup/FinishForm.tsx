"use client";

import { useTranslations } from "next-intl";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { finishSetup } from "./actions";

export function FinishForm({ children }: { children: React.ReactNode }) {
  const t = useTranslations("setup.finish");
  return (
    <form action={finishSetup} className="flex flex-col gap-5">
      {children}
      <FormFooter backHref="/setup/email">
        <SubmitButton>{t("submit")}</SubmitButton>
      </FormFooter>
    </form>
  );
}
