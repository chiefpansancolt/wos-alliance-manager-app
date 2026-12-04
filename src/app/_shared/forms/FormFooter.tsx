"use client";

import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  disabled,
  color,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  color?: "primary" | "error";
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="contained"
      color={color}
      size="large"
      disabled={pending || disabled}
    >
      {children}
    </Button>
  );
}

export function SkipButton({
  action,
  children,
}: {
  action: () => Promise<void>;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      formAction={action}
      formNoValidate
      variant="outlined"
      color="inherit"
      size="large"
      disabled={pending}
    >
      {children}
    </Button>
  );
}

export function FormFooter({
  backHref,
  children,
}: {
  backHref?: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1,
        borderTop: 1,
        borderColor: "divider",
        pt: 2,
      }}
    >
      {backHref ? (
        <Button component={Link} href={backHref} variant="outlined" color="inherit" size="large">
          Back
        </Button>
      ) : (
        <span />
      )}
      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>{children}</Box>
    </Box>
  );
}
