// Run with Node 22.18+ via node scripts/check-fuss.mjs.
import assert from "node:assert/strict";
import { getFindings, getQuickstart, parseFindings, withFindingDates } from "../lib/fuss.ts";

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
  assert.deepEqual(await withFindingDates(parseFindings(markdown.replace(table, changed + "\n"))), data);
}
assert.throws(() => parseFindings(markdown.replace(table, "")));
const dates = ["2025-02-01", "—", "2026-01-02", "2026-01-02", "2024-02-01", "2026-12-01"];
const dated = rows.map((row, i) => "|" + [i === 0 ? "Date" : i === 1 ? "---" : dates[i-2] ?? "—", ...row].join("|") + "|").join("\n");
const sorted = parseFindings(markdown.replace(table, dated + "\n"));
const issue = rows[0].findIndex(cell => cell.trim() === "Issue");
const labels = rows.slice(2).map(row => row[issue].match(/#\d+/)[0]);
assert.deepEqual(sorted.latest.map(row => row.label), [5, 2, 3, 0, 4].map(i => labels[i]));
assert.deepEqual(sorted.earlier.map(row => row.label), [labels[1], ...labels.slice(6)]);
const live = [...data.latest, ...data.earlier];
assert(live.every(row => row.reportedAt !== null));
assert.deepEqual(live.map(row => row.reportedAt), [...live.map(row => row.reportedAt)].sort((a, b) => b - a));
assert.equal(new Set(live.map(row => row.label)).size, labels.length);
assert.deepEqual(commands.split("\n").slice(0, 3), [
  "git clone https://github.com/kriyanshii/fuss.git", "cd fuss", "go build -o toykv ./examples/toykv",
]);
assert.match(commands.split("\n")[3], /^go run \. .*examples\/toykv\/toykv\.yaml/);
console.log(`${data.reported} reports across ${data.projects} projects, ${data.fixed} fixed`);
console.table([...data.latest, ...data.earlier].map(({project,label,status,repro}) => ({project,label,status,repro})));
