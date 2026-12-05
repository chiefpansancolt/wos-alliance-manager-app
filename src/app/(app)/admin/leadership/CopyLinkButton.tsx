"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/app/_shared/ui/Button";

export function CopyLinkButton({
  link,
  label,
  variant = "text",
}: {
  link: string;
  label?: string;
  variant?: "text" | "outline";
}) {
  const t = useTranslations("leadership");
  const inviteDialog = useTranslations("leadership.inviteDialog");
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(null), 2500);
  }

  return (
    <>
      <Button variant={variant} onClick={copy}>
        {copied === "yes" ? t("copy.copied") : (label ?? inviteDialog("copyLink"))}
      </Button>
      <span role="status" className="sr-only">
        {copied === "yes"
          ? t("copy.announceCopied")
          : copied === "failed"
            ? t("copy.announceFailed")
            : ""}
      </span>
    </>
  );
}
