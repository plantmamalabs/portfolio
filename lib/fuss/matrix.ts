import snapshot from "@/data/fuss-matrix.json";

export const CELL_STATUSES = ["covered", "ready", "guarded", "na"] as const;
export type CellStatus = (typeof CELL_STATUSES)[number];
export type DisplayStatus = "covered" | "missing" | "guarded" | "na";

export type FussMatrixRepo = {
  name: string;
  cells: Record<string, CellStatus>;
};

export type FussMatrix = {
  dir: string;
  faults: string[];
  repos: FussMatrixRepo[];
};

export type FussMatrixSnapshot = {
  synced_at: string;
  commit_sha: string;
  matrix: FussMatrix;
};

export const GUARDED_TOOLTIP =
  "Guarded — requires scenario preconditions (e.g., direct I/O or proxy wiring). Run `fuss faults --config <yaml>` for exact details.";

const EXPECTED_REPOS = 36;

function isCellStatus(value: unknown): value is CellStatus {
  return typeof value === "string" && (CELL_STATUSES as readonly string[]).includes(value);
}

export function displayStatus(status: CellStatus): DisplayStatus {
  return status === "ready" ? "missing" : status;
}

export function parseFussMatrixSnapshot(value: unknown): FussMatrixSnapshot {
  if (!value || typeof value !== "object") throw new Error("Fuss matrix snapshot must be an object");
  const snapshotValue = value as Record<string, unknown>;
  if (typeof snapshotValue.synced_at !== "string" || !snapshotValue.synced_at) {
    throw new Error("Fuss matrix snapshot is missing synced_at");
  }
  if (typeof snapshotValue.commit_sha !== "string" || !/^[0-9a-f]{7,40}$/i.test(snapshotValue.commit_sha)) {
    throw new Error("Fuss matrix snapshot is missing commit_sha");
  }
  const matrix = snapshotValue.matrix;
  if (!matrix || typeof matrix !== "object") throw new Error("Fuss matrix snapshot is missing matrix");
  const raw = matrix as Record<string, unknown>;
  if (typeof raw.dir !== "string" || !raw.dir) throw new Error("Fuss matrix is missing dir");
  if (!Array.isArray(raw.faults) || raw.faults.length === 0 || raw.faults.some(fault => typeof fault !== "string" || !fault)) {
    throw new Error("Fuss matrix faults must be a non-empty string array");
  }
  if (!Array.isArray(raw.repos) || raw.repos.length !== EXPECTED_REPOS) {
    throw new Error(`Fuss matrix must contain ${EXPECTED_REPOS} repos`);
  }
  const faults = raw.faults as string[];
  const repos = raw.repos.map((repo, index) => {
    if (!repo || typeof repo !== "object") throw new Error(`Fuss matrix repo ${index} is invalid`);
    const row = repo as Record<string, unknown>;
    if (typeof row.name !== "string" || !row.name) throw new Error(`Fuss matrix repo ${index} is missing name`);
    if (!row.cells || typeof row.cells !== "object") throw new Error(`Fuss matrix repo ${row.name} is missing cells`);
    const cells = row.cells as Record<string, unknown>;
    const parsed: Record<string, CellStatus> = {};
    for (const fault of faults) {
      const status = cells[fault];
      if (!isCellStatus(status)) throw new Error(`Fuss matrix ${row.name}.${fault} has an invalid status`);
      parsed[fault] = status;
    }
    return { name: row.name, cells: parsed };
  });
  if (new Set(repos.map(repo => repo.name)).size !== repos.length) {
    throw new Error("Fuss matrix contains duplicate repo names");
  }
  return {
    synced_at: snapshotValue.synced_at,
    commit_sha: snapshotValue.commit_sha,
    matrix: { dir: raw.dir, faults, repos },
  };
}

export function loadFussMatrix(): FussMatrixSnapshot {
  return parseFussMatrixSnapshot(snapshot);
}
