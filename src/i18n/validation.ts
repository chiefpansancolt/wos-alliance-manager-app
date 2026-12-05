import type en from "./messages/en.json";

type KeyPaths<T> = {
  [K in keyof T & string]: T[K] extends string ? K : `${K}.${KeyPaths<T[K]>}`;
}[keyof T & string];

/** The `validation` translator. Schemas take it so their messages follow the person's language. */
export type Validation = (
  key: KeyPaths<(typeof en)["validation"]>,
  values?: Record<string, string | number>,
) => string;
