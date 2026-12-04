import clsx from "clsx";
import { LABEL_CLASS } from "./inputStyles";

/** A radio or checkbox with its label. The whole row is a 44px tap target. */
export function Choice({
  type,
  label,
  className,
  ...inputProps
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  type: "radio" | "checkbox";
  label: React.ReactNode;
}) {
  return (
    <label className={clsx("flex min-h-11 cursor-pointer items-center gap-2 text-sm", className)}>
      <input type={type} className="size-[18px] accent-primary" {...inputProps} />
      {label}
    </label>
  );
}

export function ChoiceGroup({
  legend,
  error,
  row,
  className,
  children,
}: {
  legend: string;
  error?: string;
  row?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className={clsx("m-0 min-w-0 border-0 p-0", className)}>
      <legend className={clsx(LABEL_CLASS, "mb-0.5 p-0")}>{legend}</legend>
      <div className={clsx("flex", row ? "flex-wrap gap-x-5" : "flex-col")}>{children}</div>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </fieldset>
  );
}
