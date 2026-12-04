export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
}

export const initialFormState: FormState = {};

/** True once an action has finished without an error, so a dialog can close itself. */
export function didSucceed(state: FormState): boolean {
  return state !== initialFormState && !state.error && !state.fieldErrors;
}
