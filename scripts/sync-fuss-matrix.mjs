#!/usr/bin/env node
// Clone kriyanshii/fuss main, run `go run . matrix examples/ --json`, and write
// a committed snapshot. Usage: node scripts/sync-fuss-matrix.mjs
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CELL_STATUSES = new Set(["covered", "ready", "guarded", "na"]);
const EXPECTED_REPOS = 36;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, "data", "fuss-matrix.json");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.status !== 0) {
    const detail = (result.stderr || result.stdout || "").trim();
    throw new Error(`${command} ${args.join(" ")} failed${detail ? `: ${detail}` : ""}`);
  }
  return result.stdout;
}

function validateMatrix(matrix) {
  if (!matrix || typeof matrix !== "object") throw new Error("matrix JSON must be an object");
  if (typeof matrix.dir !== "string" || !matrix.dir) throw new Error("matrix.dir is required");
  if (!Array.isArray(matrix.faults) || matrix.faults.length === 0) throw new Error("matrix.faults must be a non-empty array");
  if (!Array.isArray(matrix.repos) || matrix.repos.length !== EXPECTED_REPOS) {
    throw new Error(`matrix.repos must contain ${EXPECTED_REPOS} example folders`);
  }
  const names = new Set();
  for (const repo of matrix.repos) {
    if (!repo || typeof repo.name !== "string" || !repo.name) throw new Error("each repo needs a name");
    if (names.has(repo.name)) throw new Error(`duplicate repo ${repo.name}`);
    names.add(repo.name);
    if (!repo.cells || typeof repo.cells !== "object") throw new Error(`${repo.name} is missing cells`);
    for (const fault of matrix.faults) {
      if (!CELL_STATUSES.has(repo.cells[fault])) {
        throw new Error(`${repo.name}.${fault} must be covered, ready, guarded, or na`);
      }
    }
  }
}

const work = mkdtempSync(join(tmpdir(), "fuss-matrix-"));
try {
  const src = join(work, "src");
  run("git", ["clone", "--depth=1", "--branch", "main", "https://github.com/kriyanshii/fuss.git", src]);
  const commit_sha = run("git", ["-C", src, "rev-parse", "HEAD"]).trim();
  const raw = run("go", ["run", ".", "matrix", "examples/", "--json"], { cwd: src });
  const matrix = JSON.parse(raw);
  validateMatrix(matrix);
  const snapshot = {
    synced_at: new Date().toISOString(),
    commit_sha,
    matrix: { dir: matrix.dir, faults: matrix.faults, repos: matrix.repos },
  };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`Wrote ${outFile} (${matrix.repos.length} repos, ${commit_sha})`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
