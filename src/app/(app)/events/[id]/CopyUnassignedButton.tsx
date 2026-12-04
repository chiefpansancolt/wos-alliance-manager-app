"use client";

import { useState } from "react";
import { Button } from "@/app/_shared/ui/Button";

export function CopyUnassignedButton({ names }: { names: string[] }) {
  const [message, setMessage] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(names.join("\n"));
      setMessage(`Copied ${names.length} name${names.length === 1 ? "" : "s"}`);
    } catch {
      setMessage("Could not copy. Your browser blocked clipboard access.");
    }
  }

  return (
    <>
      <Button onClick={copy} disabled={names.length === 0}>
        Copy unassigned list
      </Button>
      <span role="status" className="self-center text-xs text-muted">
        {message ?? (names.length === 0 ? "Everyone is assigned" : "")}
      </span>
    </>
  );
}
