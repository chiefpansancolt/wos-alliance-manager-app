"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: React.ReactNode;
}

const subscribeToNothing = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

/** Opens the native dialog as a modal when `open` is true. The portal keeps it out of any parent form. */
function useModalDialog(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  const isClient = useIsClient();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open, isClient]);

  return { ref, isClient };
}

function closeOnBackdropClick(onClose: () => void) {
  return (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };
}

const DIALOG_WIDTHS = { md: "max-w-md", lg: "max-w-lg", xl: "max-w-[560px]" } as const;

/** A centered modal on the native dialog element, which traps focus and closes on Escape. */
export function Dialog({
  open,
  onClose,
  labelledBy,
  size = "md",
  role,
  children,
}: SheetProps & { size?: keyof typeof DIALOG_WIDTHS; role?: "alertdialog" }) {
  const { ref, isClient } = useModalDialog(open);
  if (!isClient) return null;

  return createPortal(
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={closeOnBackdropClick(onClose)}
      className={clsx(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overflow-y-auto rounded-lg border border-line bg-surface p-0 text-fg backdrop:bg-black/50",
        DIALOG_WIDTHS[size],
      )}
    >
      {open ? children : null}
    </dialog>,
    document.body,
  );
}

/** A full-height panel at a screen edge. The caller sets its width and background. */
export function SideSheet({
  side,
  open,
  onClose,
  labelledBy,
  className,
  children,
}: SheetProps & { side: "left" | "right"; className?: string }) {
  const { ref, isClient } = useModalDialog(open);
  if (!isClient) return null;

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={closeOnBackdropClick(onClose)}
      className={clsx(
        "fixed inset-y-0 m-0 h-dvh max-h-none max-w-none border-0 p-0 text-fg backdrop:bg-black/50",
        side === "right" ? "right-0 left-auto" : "right-auto left-0",
        className,
      )}
    >
      {open ? children : null}
    </dialog>,
    document.body,
  );
}
