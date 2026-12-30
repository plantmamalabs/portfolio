#!/usr/bin/env bash
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git clone --depth=1 --branch main https://github.com/kriyanshii/fuss.git "$work/src"
(
  cd "$work/src"
  go build -o "$work/fuss" .
  "$work/fuss" matrix examples/ --json
) > "$work/matrix.json"
node - "$work/matrix.json" <<'JS'
const {repos, faults} = require(process.argv[2])
if (!repos.length || !faults.length || !repos.every(r => r.name &&
  faults.every(f => ['covered','ready','guarded','na'].includes(r.cells[f]))))
  throw Error("Invalid Fuss matrix")
JS
cp "$work/matrix.json" content/fuss/matrix.json
