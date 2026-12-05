"use client";

import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { Button, LinkButton, type ButtonVariant } from "@/app/_shared/ui/Button";

export function SubmitButton({
  children,
  disabled,
  variant = "primary",
}: {
  children: React.ReactNode;
  disabled?: boolean;
  variant?: ButtonVariant;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending || disabled}>
      {children}
    </Button>
  );
}

export function SkipButton({
  action,
  children,
}: {
  action: () => Promise<void>;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" formAction={action} formNoValidate disabled={pending}>
      {children}
    </Button>
  );
}

export function FormFooter({
  backHref,
  children,
}: {
  backHref?: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("common");
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
      {backHref ? <LinkButton href={backHref}>{t("back")}</LinkButton> : <span />}
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
