"use client";

import { useState } from "react";
import { Button } from "@/app/_shared/ui/Button";

export function CopyLinkButton({
  link,
  label = "Copy link",
  variant = "text",
}: {
  link: string;
  label?: string;
  variant?: "text" | "outline";
}) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(null), 2500);
  }

  return (
    <>
      <Button variant={variant} onClick={copy}>
        {copied === "yes" ? "Copied" : label}
      </Button>
      <span role="status" className="sr-only">
        {copied === "yes" ? "Link copied" : copied === "failed" ? "Could not copy the link" : ""}
      </span>
    </>
  );
}
