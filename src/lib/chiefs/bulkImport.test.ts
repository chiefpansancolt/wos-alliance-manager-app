import { describe, expect, it } from "vitest";
import { parseChiefImport } from "./bulkImport";

describe("parseChiefImport", () => {
  it("reads name and ID lines", () => {
    const result = parseChiefImport("Frosty,123\nKnight,456\n");
    expect(result.rows).toEqual([
      { name: "Frosty", gameId: "123" },
      { name: "Knight", gameId: "456" },
    ]);
    expect(result.problems).toEqual([]);
  });

  it("reads tab separated spreadsheet rows and skips blank lines", () => {
    const result = parseChiefImport("Frosty\t123\r\n\r\nKnight\t456");
    expect(result.rows.map((row) => row.gameId)).toEqual(["123", "456"]);
  });

  it("keeps commas inside quoted names", () => {
    const result = parseChiefImport('"Smith, John",789\n"Say ""hi""",790');
    expect(result.rows.map((row) => row.name)).toEqual(["Smith, John", 'Say "hi"']);
  });

  it("skips a header row", () => {
    const result = parseChiefImport("chiefName,chiefID\nFrosty,123");
    expect(result.rows).toEqual([{ name: "Frosty", gameId: "123" }]);
    expect(result.problems).toEqual([]);
  });

  it("keeps the first line when an ID repeats and counts the repeat", () => {
    const result = parseChiefImport("Frosty,123\nFrosty Again,123\nKnight,456");
    expect(result.rows).toEqual([
      { name: "Frosty", gameId: "123" },
      { name: "Knight", gameId: "456" },
    ]);
    expect(result.repeatedInPaste).toBe(1);
  });

  it("reports the line number of each bad line", () => {
    const result = parseChiefImport(
      ["Frosty,123", "no id here", ",555", `${"x".repeat(41)},556`, "Knight,12ab", "A,B,3"].join(
        "\n",
      ),
    );
    expect(result.rows).toHaveLength(1);
    expect(result.problems).toEqual([
      { line: 2, kind: "format" },
      { line: 3, kind: "name" },
      { line: 4, kind: "name" },
      { line: 5, kind: "id" },
      { line: 6, kind: "format" },
    ]);
  });

  it("rejects an ID longer than 12 digits", () => {
    expect(parseChiefImport("Frosty,1234567890123").problems).toEqual([{ line: 1, kind: "id" }]);
  });
});
