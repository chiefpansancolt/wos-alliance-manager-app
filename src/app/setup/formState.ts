export interface SetupActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
}

export const initialSetupState: SetupActionState = {};
