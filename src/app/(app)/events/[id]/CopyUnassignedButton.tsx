"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/app/_shared/ui/Button";

export function CopyUnassignedButton({ names }: { names: string[] }) {
  const t = useTranslations("events.copy");
  const [message, setMessage] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(names.join("\n"));
      setMessage(t("copied", { count: names.length, amount: String(names.length) }));
    } catch {
      setMessage(t("failed"));
    }
  }

  return (
    <>
      <Button onClick={copy} disabled={names.length === 0}>
        {t("button")}
      </Button>
      <span role="status" className="self-center text-xs text-muted">
        {message ?? (names.length === 0 ? t("everyoneAssigned") : "")}
      </span>
    </>
  );
}
