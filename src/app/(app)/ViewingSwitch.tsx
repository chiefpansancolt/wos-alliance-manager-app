"use client";

import { useTransition } from "react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import type { Viewing } from "@/lib/viewing";
import { setViewing } from "./actions";

const OPTIONS: Viewing[] = ["both", "main", "farm"];

export function ViewingSwitch({ viewing }: { viewing: Viewing }) {
  const t = useTranslations("shell");
  const [isPending, startTransition] = useTransition();

  return (
    <div role="group" aria-label={t("viewing")} className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-navy-muted">{t("viewingHeading")}</span>
      <div className="flex flex-wrap gap-1.5">
        {OPTIONS.map((value) => {
          const selected = value === viewing;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              disabled={isPending}
              onClick={() => startTransition(() => setViewing(value))}
              className={clsx(
                "min-h-11 cursor-pointer rounded-md border px-3 text-[13px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-70",
                selected
                  ? "border-accent bg-accent font-semibold text-accent-ink"
                  : "border-navy-line text-navy-fg hover:bg-accent/10",
              )}
            >
              {t(`viewingOptions.${value}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
