import clsx from "clsx";
import { useTranslations } from "next-intl";
import { SETUP_STEPS, stepIndex, type SetupStepKey } from "@/lib/setup/steps";

export function StepIndicator({ active }: { active: SetupStepKey }) {
  const t = useTranslations("setup.steps");
  const activeIndex = stepIndex(active);

  return (
    <ol className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
      {SETUP_STEPS.map((step, index) => {
        const isActive = index === activeIndex;
        const isDone = index < activeIndex;
        return (
          <li
            key={step.key}
            aria-current={isActive ? "step" : undefined}
            className={clsx(
              "flex items-center gap-2 text-[13px]",
              isActive ? "font-bold text-fg" : "text-muted",
            )}
          >
            <span
              aria-hidden="true"
              className={clsx(
                "flex size-7 flex-none items-center justify-center rounded-full border font-semibold",
                isActive && "border-primary bg-primary text-on-primary",
                isDone && "border-fg bg-fg text-surface",
                !isActive && !isDone && "border-line bg-surface text-muted",
              )}
            >
              {index + 1}
            </span>
            {t(step.key)}
          </li>
        );
      })}
    </ol>
  );
}
