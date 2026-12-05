import Link from "next/link";
import clsx from "clsx";

export type ButtonVariant = "primary" | "outline" | "danger" | "text" | "textDanger";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-[18px] text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "border-primary bg-primary text-on-primary hover:brightness-95",
  outline: "border-fg bg-surface text-fg hover:bg-subtle",
  danger: "border-danger bg-danger text-on-danger hover:brightness-95",
  text: "border-transparent px-3 text-link hover:bg-subtle",
  textDanger: "border-transparent px-3 text-danger hover:bg-subtle",
};

const DISABLED = "cursor-not-allowed opacity-50";

/** A disabled button keeps its colors but must not react to the pointer. */
const withoutHover = (classes: string) =>
  classes
    .split(" ")
    .filter((name) => !name.startsWith("hover:"))
    .join(" ");

function buttonClass(variant: ButtonVariant, className?: string, disabled?: boolean) {
  return clsx(
    BASE,
    disabled ? withoutHover(VARIANTS[variant]) : VARIANTS[variant],
    disabled ? DISABLED : "cursor-pointer",
    className,
  );
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

export function Button({ variant = "outline", className, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass(variant, className, rest.disabled)} {...rest} />
  );
}

interface LinkButtonProps {
  href: string;
  variant?: ButtonVariant;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}

export function LinkButton({
  href,
  variant = "outline",
  disabled,
  className,
  children,
  ...rest
}: LinkButtonProps) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={buttonClass(variant, className, true)}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, className)} {...rest}>
      {children}
    </Link>
  );
}

export function TextLink({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  return (
    <Link
      href={href}
      className={clsx(
        "text-link underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  );
}
