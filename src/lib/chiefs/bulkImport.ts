const IMPORT_NAME_MAX_LENGTH = 40;

const GAME_ID_PATTERN = /^\d{1,12}$/;
const HEADER_ID_PATTERN = /^(chief|game|player)?[ _]?id$/i;

interface ImportRow {
  name: string;
  gameId: string;
}

export interface ImportProblem {
  line: number;
  kind: "format" | "name" | "id";
}

export interface ParsedImport {
  /** One row per chief ID. When an ID appears twice, the first line wins. */
  rows: ImportRow[];
  repeatedInPaste: number;
  problems: ImportProblem[];
}

function splitFields(line: string): string[] {
  const delimiter = line.includes("\t") ? "\t" : ",";
  const fields: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char !== '"') current += char;
      else if (line[i + 1] === '"') {
        current += '"';
        i++;
      } else quoted = false;
    } else if (char === '"' && current === "") quoted = true;
    else if (char === delimiter) {
      fields.push(current.trim());
      current = "";
    } else current += char;
  }
  fields.push(current.trim());
  return fields;
}

/** Reads `name,ID` lines from a pasted CSV or spreadsheet selection. A header row is skipped. */
export function parseChiefImport(text: string): ParsedImport {
  const rows = new Map<string, ImportRow>();
  const problems: ImportProblem[] = [];
  let repeatedInPaste = 0;
  let sawFirstLine = false;

  text.split(/\r?\n/).forEach((raw, index) => {
    if (raw.trim() === "") return;
    const line = index + 1;
    const fields = splitFields(raw);
    const isHeader = !sawFirstLine && fields.length === 2 && HEADER_ID_PATTERN.test(fields[1]);
    sawFirstLine = true;
    if (isHeader) return;

    if (fields.length !== 2) {
      problems.push({ line, kind: "format" });
      return;
    }
    const [name, gameId] = fields;
    if (name === "" || name.length > IMPORT_NAME_MAX_LENGTH) {
      problems.push({ line, kind: "name" });
      return;
    }
    if (!GAME_ID_PATTERN.test(gameId)) {
      problems.push({ line, kind: "id" });
      return;
    }
    if (rows.has(gameId)) repeatedInPaste += 1;
    else rows.set(gameId, { name, gameId });
  });

  return { rows: [...rows.values()], repeatedInPaste, problems };
}
