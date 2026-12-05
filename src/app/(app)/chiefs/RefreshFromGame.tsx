"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { refreshChiefsFromGame, type RefreshState } from "./actions";

export function RefreshFromGame({ enabled }: { enabled: boolean }) {
  const t = useTranslations("chiefs.refresh");
  const [isRunning, startRefresh] = useTransition();
  const [result, setResult] = useState<RefreshState | null>(null);

  return (
    <>
      <Button
        disabled={!enabled || isRunning}
        title={enabled ? undefined : t("needsKey")}
        onClick={() => startRefresh(async () => setResult(await refreshChiefsFromGame()))}
      >
        {isRunning ? t("running") : t("button")}
      </Button>
      {result && !isRunning && (
        <div className="basis-full">
          <Alert severity={result.error ? "error" : "success"}>
            {result.error ?? result.summary}
          </Alert>
        </div>
      )}
    </>
  );
}
