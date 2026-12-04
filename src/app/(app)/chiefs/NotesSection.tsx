"use client";

import { useActionState, useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState, type FormState } from "@/app/_shared/forms/formState";
import { RLevelChip } from "./chips";
import { addNote, deleteNote, updateNote } from "./actions";

export interface NoteView {
  id: string;
  text: string;
  when: string;
  authorName: string;
  authorRank: string | null;
  canEdit: boolean;
}

function succeeded(state: FormState): boolean {
  return state !== initialFormState && !state.error && !state.fieldErrors;
}

function AddNoteForm({ chiefId }: { chiefId: string }) {
  const [state, formAction] = useActionState(addNote, initialFormState);
  return (
    <Paper component="form" action={formAction} variant="outlined" sx={{ p: 2.5 }}>
      <input type="hidden" name="chiefId" value={chiefId} />
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        <Field
          name="text"
          label="Add a note"
          placeholder="Visible to leadership only"
          multiline
          minRows={3}
          state={state}
        />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Saved with your name and the date.
          </Typography>
          <SubmitButton>Add note</SubmitButton>
        </Box>
      </Box>
    </Paper>
  );
}

function EditNoteDialog({ note, onClose }: { note: NoteView; onClose: () => void }) {
  const [state, formAction] = useActionState(updateNote, initialFormState);
  useEffect(() => {
    if (succeeded(state)) onClose();
  }, [state, onClose]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="edit-note-title">
      <form action={formAction}>
        <input type="hidden" name="noteId" value={note.id} />
        <DialogTitle id="edit-note-title">Edit note</DialogTitle>
        <DialogContent>
          <Field
            name="text"
            label="Note"
            multiline
            minRows={3}
            initialValue={note.text}
            state={state}
            sx={{ mt: 1 }}
          />
          {state.error && (
            <Alert severity="error" sx={{ mt: 1.5 }}>
              {state.error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" size="large" onClick={onClose}>
            Cancel
          </Button>
          <SubmitButton>Save note</SubmitButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}

function DeleteNoteDialog({ note, onClose }: { note: NoteView; onClose: () => void }) {
  const [state, formAction] = useActionState(deleteNote, initialFormState);
  useEffect(() => {
    if (succeeded(state)) onClose();
  }, [state, onClose]);

  return (
    <Dialog open onClose={onClose} aria-labelledby="delete-note-title">
      <form action={formAction}>
        <input type="hidden" name="noteId" value={note.id} />
        <DialogTitle id="delete-note-title">Delete this note?</DialogTitle>
        <DialogContent>
          <DialogContentText>This cannot be undone.</DialogContentText>
          {state.error && (
            <Alert severity="error" sx={{ mt: 1.5 }}>
              {state.error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" size="large" onClick={onClose}>
            Cancel
          </Button>
          <SubmitButton color="error">Delete note</SubmitButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export function NotesSection({
  chiefId,
  notes,
  isSiteAdmin,
}: {
  chiefId: string;
  notes: NoteView[];
  isSiteAdmin: boolean;
}) {
  const [editing, setEditing] = useState<NoteView | null>(null);
  const [deleting, setDeleting] = useState<NoteView | null>(null);

  return (
    <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
      <Typography variant="h2" sx={{ fontSize: 18 }}>
        Notes
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: -0.5 }}>
        {isSiteAdmin
          ? "You are a site admin, so you can edit or delete any note."
          : "You can edit or delete only the notes you added."}
      </Typography>
      <AddNoteForm chiefId={chiefId} />
      {notes.length === 0 ? (
        <Typography color="text.secondary">No notes yet.</Typography>
      ) : (
        <Paper variant="outlined" component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
          {notes.map((note) => (
            <Box
              component="li"
              key={note.id}
              sx={{ p: 2, "& + &": { borderTop: 1, borderColor: "divider" } }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                  fontSize: 13,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {note.when}
                </Typography>
                <strong>{note.authorName}</strong>
                {note.authorRank && <RLevelChip level={note.authorRank} />}
              </Box>
              <Typography sx={{ mt: 0.75, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {note.text}
              </Typography>
              {note.canEdit && (
                <Box sx={{ display: "flex", gap: 0.5, mt: 0.5, ml: -1 }}>
                  <Button
                    size="medium"
                    onClick={() => setEditing(note)}
                    aria-label={`Edit note from ${note.when}`}
                  >
                    Edit
                  </Button>
                  <Button
                    size="medium"
                    color="error"
                    onClick={() => setDeleting(note)}
                    aria-label={`Delete note from ${note.when}`}
                  >
                    Delete
                  </Button>
                </Box>
              )}
            </Box>
          ))}
        </Paper>
      )}
      {editing && (
        <EditNoteDialog key={editing.id} note={editing} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <DeleteNoteDialog key={deleting.id} note={deleting} onClose={() => setDeleting(null)} />
      )}
    </Box>
  );
}
