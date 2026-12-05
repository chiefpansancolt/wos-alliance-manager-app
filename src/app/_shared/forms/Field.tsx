"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { INPUT_CLASS, LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import type { FormState } from "./formState";

interface FieldFrameProps {
  label: string;
  required?: boolean;
  className?: string;
  inputId: string;
  messageId: string;
  message?: string;
  isError: boolean;
  children: React.ReactNode;
}

function FieldFrame({
  label,
  required,
  className,
  inputId,
  messageId,
  message,
  isError,
  children,
}: FieldFrameProps) {
  return (
    <div className={clsx("flex min-w-0 flex-1 flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className={LABEL_CLASS}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {message && (
        <p
          id={messageId}
          role={isError ? "alert" : undefined}
          className={clsx("text-xs", isError ? "text-danger" : "text-muted")}
        >
          {message}
        </p>
      )}
    </div>
  );
}

interface FieldOptions {
  name: string;
  label: string;
  state: FormState;
  initialValue?: string;
  helperText?: string;
  required?: boolean;
  className?: string;
}

/** Shows the server error for a field until the person edits it again. */
function useFieldState({ name, state, initialValue = "", helperText }: FieldOptions) {
  const id = useId();
  const [editedAfter, setEditedAfter] = useState<FormState | null>(null);
  const error = editedAfter === state ? undefined : state.fieldErrors?.[name];
  const message = error ?? helperText;
  return {
    id,
    messageId: `${id}-message`,
    error,
    message,
    value: state.values?.[name] ?? initialValue,
    markEdited: () => setEditedAfter(state),
    describedBy: message ? `${id}-message` : undefined,
  };
}

type InputProps = FieldOptions &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue" | "className"> & {
    numeric?: boolean;
  };

export function Field(props: InputProps) {
  const {
    name,
    label,
    state,
    initialValue,
    helperText,
    required,
    className,
    numeric,
    onChange,
    ...inputProps
  } = props;
  const field = useFieldState({ name, label, state, initialValue, helperText });

  return (
    <FieldFrame
      label={label}
      required={required}
      className={className}
      inputId={field.id}
      messageId={field.messageId}
      message={field.message}
      isError={Boolean(field.error)}
    >
      <input
        id={field.id}
        name={name}
        required={required}
        defaultValue={field.value}
        inputMode={numeric ? "numeric" : undefined}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy}
        className={INPUT_CLASS}
        onChange={(event) => {
          field.markEdited();
          onChange?.(event);
        }}
        {...inputProps}
      />
    </FieldFrame>
  );
}

type SelectProps = FieldOptions & {
  children: React.ReactNode;
};

export function SelectField({ children, ...options }: SelectProps) {
  const { name, label, required, className } = options;
  const field = useFieldState(options);

  return (
    <FieldFrame
      label={label}
      required={required}
      className={className}
      inputId={field.id}
      messageId={field.messageId}
      message={field.message}
      isError={Boolean(field.error)}
    >
      <select
        id={field.id}
        name={name}
        required={required}
        defaultValue={field.value}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy}
        className={INPUT_CLASS}
        onChange={field.markEdited}
      >
        {children}
      </select>
    </FieldFrame>
  );
}

type TextAreaProps = FieldOptions & { placeholder?: string; rows?: number };

export function TextAreaField({ placeholder, rows = 3, ...options }: TextAreaProps) {
  const { name, label, required, className } = options;
  const field = useFieldState(options);

  return (
    <FieldFrame
      label={label}
      required={required}
      className={className}
      inputId={field.id}
      messageId={field.messageId}
      message={field.message}
      isError={Boolean(field.error)}
    >
      <textarea
        id={field.id}
        name={name}
        required={required}
        rows={rows}
        placeholder={placeholder}
        defaultValue={field.value}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.describedBy}
        className={clsx(INPUT_CLASS, "min-h-24 resize-y py-2.5")}
        onChange={field.markEdited}
      />
    </FieldFrame>
  );
}
