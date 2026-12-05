/** The longest stock message body a leader can save. The game does not publish its own limit. */
export const STOCK_MESSAGE_MAX_LENGTH = 500;

export const STOCK_MESSAGE_TITLE_MAX_LENGTH = 60;

/** Browsers submit a textarea line break as two characters. A person sees one. */
export function normalizeLineBreaks(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

/** Counts characters the way a person does, so an emoji is one character, not two. */
export function characterCount(text: string): number {
  return Array.from(text).length;
}

export function clipToCharacters(text: string, max: number): string {
  const characters = Array.from(text);
  return characters.length <= max ? text : characters.slice(0, max).join("");
}
