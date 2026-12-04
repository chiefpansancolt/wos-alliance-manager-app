"use client";

import NextLink from "next/link";
import Button, { type ButtonProps } from "@mui/material/Button";
import MuiLink, { type LinkProps } from "@mui/material/Link";

export function LinkButton(props: ButtonProps<typeof NextLink>) {
  return <Button component={NextLink} {...props} />;
}

export function TextLink(props: LinkProps<typeof NextLink>) {
  return <MuiLink component={NextLink} {...props} />;
}
