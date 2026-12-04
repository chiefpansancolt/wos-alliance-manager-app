import clsx from "clsx";
import { AlertIcon, CheckCircleIcon, InfoIcon } from "./icons";

type Severity = "error" | "info" | "success";

const STYLES: Record<Severity, string> = {
  error: "bg-error-bg text-error-fg",
  info: "bg-info-bg text-info-fg",
  success: "bg-success-bg text-success-fg",
};

const ICONS = { error: AlertIcon, info: InfoIcon, success: CheckCircleIcon };

export function Alert({
  severity,
  className,
  children,
}: {
  severity: Severity;
  className?: string;
  children: React.ReactNode;
}) {
  const Icon = ICONS[severity];
  return (
    <div
      role={severity === "error" ? "alert" : "status"}
      className={clsx(
        "flex items-start gap-3 rounded-md px-4 py-3 text-sm",
        STYLES[severity],
        className,
      )}
    >
      <Icon className="mt-px size-5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
