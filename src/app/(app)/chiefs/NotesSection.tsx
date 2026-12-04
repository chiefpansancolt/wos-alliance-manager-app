"use client";

import { useActionState, useEffect, useState } from "react";
import { TextAreaField } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState, type FormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { Panel } from "@/app/_shared/ui/Panel";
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
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-5"
    >
      <input type="hidden" name="chiefId" value={chiefId} />
      <TextAreaField
        name="text"
        label="Add a note"
        placeholder="Visible to leadership only"
        state={state}
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted">Saved with your name and the date.</span>
        <SubmitButton>Add note</SubmitButton>
      </div>
    </form>
  );
}

function EditNoteDialog({ note, onClose }: { note: NoteView; onClose: () => void }) {
  const [state, formAction] = useActionState(updateNote, initialFormState);
  useEffect(() => {
    if (succeeded(state)) onClose();
  }, [state, onClose]);

  return (
    <Dialog open onClose={onClose} labelledBy="edit-note-title" size="lg">
      <form action={formAction} className="flex flex-col gap-4 p-6">
        <input type="hidden" name="noteId" value={note.id} />
        <h2 id="edit-note-title" className="text-xl font-semibold">
          Edit note
        </h2>
        <TextAreaField name="text" label="Note" initialValue={note.text} state={state} />
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <SubmitButton>Save note</SubmitButton>
        </div>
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
    <Dialog open onClose={onClose} labelledBy="delete-note-title">
      <form action={formAction} className="flex flex-col gap-4 p-6">
        <input type="hidden" name="noteId" value={note.id} />
        <h2 id="delete-note-title" className="text-xl font-semibold">
          Delete this note?
        </h2>
        <p className="text-sm text-muted">This cannot be undone.</p>
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <SubmitButton variant="danger">Delete note</SubmitButton>
        </div>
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
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Notes</h2>
      <p className="-mt-1 text-sm text-muted">
        {isSiteAdmin
          ? "You are a site admin, so you can edit or delete any note."
          : "You can edit or delete only the notes you added."}
      </p>
      <AddNoteForm chiefId={chiefId} />
      {notes.length === 0 ? (
        <p className="text-muted">No notes yet.</p>
      ) : (
        <Panel as="ul" className="m-0 list-none p-0">
          {notes.map((note) => (
            <li key={note.id} className="border-line p-4 not-first:border-t">
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="text-xs text-muted">{note.when}</span>
                <strong>{note.authorName}</strong>
                {note.authorRank && <RLevelChip level={note.authorRank} />}
              </div>
              <p className="mt-1.5 [overflow-wrap:anywhere] whitespace-pre-wrap">{note.text}</p>
              {note.canEdit && (
                <div className="mt-1 -ml-3 flex gap-1">
                  <Button
                    variant="text"
                    onClick={() => setEditing(note)}
                    aria-label={`Edit note from ${note.when}`}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="textDanger"
                    onClick={() => setDeleting(note)}
                    aria-label={`Delete note from ${note.when}`}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </li>
          ))}
        </Panel>
      )}
      {editing && (
        <EditNoteDialog key={editing.id} note={editing} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <DeleteNoteDialog key={deleting.id} note={deleting} onClose={() => setDeleting(null)} />
      )}
    </section>
  );
}
