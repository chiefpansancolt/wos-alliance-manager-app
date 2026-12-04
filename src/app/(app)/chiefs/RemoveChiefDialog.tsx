"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { removeChief } from "./actions";

export function RemoveChiefDialog({
  chiefId,
  name,
  farmNames,
}: {
  chiefId: string;
  name: string;
  farmNames: string[];
}) {
  const [open, setOpen] = useState(false);
  const farmNote =
    farmNames.length > 0
      ? ` Linked farm accounts (${farmNames.join(", ")}) are kept but unlinked from this main.`
      : "";

  return (
    <>
      <Button color="error" variant="contained" size="large" onClick={() => setOpen(true)}>
        Remove chief
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} aria-labelledby="remove-chief-title">
        <form action={removeChief}>
          <input type="hidden" name="id" value={chiefId} />
          <DialogTitle id="remove-chief-title">Remove {name}?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              This permanently deletes the chief, their event assignments and their notes.{farmNote}{" "}
              This cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button color="inherit" size="large" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <SubmitButton color="error">Remove chief</SubmitButton>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
