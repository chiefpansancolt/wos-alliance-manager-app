"use client";

import { useState } from "react";
import TextField, { type TextFieldProps } from "@mui/material/TextField";
import type { SetupActionState } from "./formState";

type FieldProps = Omit<TextFieldProps, "name" | "error" | "defaultValue"> & {
  name: string;
  state: SetupActionState;
  initialValue?: string;
  numeric?: boolean;
};

export function Field({
  name,
  state,
  initialValue = "",
  helperText,
  numeric,
  onChange,
  ...rest
}: FieldProps) {
  const [editedAfter, setEditedAfter] = useState<SetupActionState | null>(null);
  const error = editedAfter === state ? undefined : state.fieldErrors?.[name];

  return (
    <TextField
      name={name}
      fullWidth
      defaultValue={state.values?.[name] ?? initialValue}
      error={Boolean(error)}
      helperText={error ?? helperText}
      onChange={(event) => {
        setEditedAfter(state);
        onChange?.(event);
      }}
      slotProps={numeric ? { htmlInput: { inputMode: "numeric" } } : undefined}
      {...rest}
    />
  );
}
