type Tree = { [key: string]: string | Tree };

function isTree(value: unknown): value is Tree {
  return typeof value === "object" && value !== null;
}

/** A key a language leaves out reads as the English text, so a half finished catalog never shows a raw key. */
export function mergeOverEnglish<T extends Tree>(english: T, own: Tree): T {
  const merged: Tree = { ...english };
  for (const [key, value] of Object.entries(own)) {
    const base = merged[key];
    merged[key] = isTree(base) && isTree(value) ? mergeOverEnglish(base, value) : value;
  }
  return merged as T;
}
