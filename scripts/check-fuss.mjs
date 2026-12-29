// Run with Node 22.18+ via node scripts/check-fuss.mjs.
import assert from "node:assert/strict";
import { getFindings, getQuickstart, parseFindings } from "../lib/fuss.ts";

const [data, commands, response] = await Promise.all([
  getFindings(), getQuickstart(),
  fetch("https://raw.githubusercontent.com/kriyanshii/fuss/main/docs/trophy-case.md"),
]);
assert(response.ok);
const markdown = await response.text();
const table = markdown.match(/^\|.*\bProject\b.*\|\r?\n(?:^\|.*\|\r?\n)+/m)?.[0];
assert(table);
const rows = table.trim().split(/\r?\n/).map(line => line.split("|").slice(1, -1));
const harness = rows[0].findIndex(cell => cell.trim() === "Harness");
for (const omitHarness of [false, true]) {
  const changed = rows.map(row => "|" + row.filter((_, i) => !omitHarness || i !== harness).reverse().join("|") + "|").join("\n");
  assert.deepEqual(parseFindings(markdown.replace(table, changed + "\n")), data);
}
assert.throws(() => parseFindings(markdown.replace(table, "")));
assert(commands.includes("examples/toykv/"));
console.log(`${data.reported} reports across ${data.projects} projects, ${data.fixed} fixed`);
console.table([...data.latest, ...data.earlier].map(({project,label,status,repro}) => ({project,label,status,repro})));
