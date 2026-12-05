// Converts a message catalog between nested JSON and numbered flat lines, in English key order.
// flatten:   node scripts/catalog-flat.mjs flatten             prints "N|text" for every English message
// unflatten: node scripts/catalog-flat.mjs unflatten <code> <file>   writes src/i18n/messages/<code>.json
import { readFileSync, writeFileSync } from "node:fs";

const english = JSON.parse(readFileSync("src/i18n/messages/en.json", "utf8"));

const leaves = [];
const walk = (node, path) => {
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === "string") leaves.push({ path: [...path, key], value });
    else walk(value, [...path, key]);
  }
};
walk(english, []);

const placeholdersOf = (text) =>
  [...new Set([...text.matchAll(/\{(\w+)(?:,|\})|<(\/?\w+)>/g)].map((m) => m[1] ?? m[2]))]
    .sort()
    .join(",");

const [mode, code, file] = process.argv.slice(2);
if (mode === "flatten") {
  leaves.forEach((leaf, index) => console.log(`${index + 1}|${leaf.value}`));
} else if (mode === "unflatten") {
  const lines = readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => /^\d+\|/.test(line));
  const byNumber = new Map(
    lines.map((line) => [
      Number(line.slice(0, line.indexOf("|"))),
      line.slice(line.indexOf("|") + 1),
    ]),
  );
  const result = {};
  const problems = [];
  leaves.forEach((leaf, index) => {
    const text = byNumber.get(index + 1);
    if (text === undefined) return problems.push(`${index + 1}: missing`);
    if (placeholdersOf(text) !== placeholdersOf(leaf.value))
      problems.push(`${index + 1}: placeholders differ\n   en: ${leaf.value}\n   ${code}: ${text}`);
    if (text.includes("—")) problems.push(`${index + 1}: contains an em dash`);
    let target = result;
    for (const key of leaf.path.slice(0, -1)) target = target[key] ??= {};
    target[leaf.path.at(-1)] = text;
  });
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  writeFileSync(`src/i18n/messages/${code}.json`, `${JSON.stringify(result, null, 2)}\n`);
  console.log(`${code}: ${leaves.length} messages written`);
}
