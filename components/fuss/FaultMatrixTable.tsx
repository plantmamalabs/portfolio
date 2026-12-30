"use client";

import { useMemo, useState } from "react";
import { captureFussEvent } from "@/components/fuss-controls";
import { repo } from "@/lib/fuss";
import { displayStatus, GUARDED_TOOLTIP, type CellStatus, type FussMatrixSnapshot } from "@/lib/fuss/matrix";

const CELL_CLASS: Record<ReturnType<typeof displayStatus>, string> = {
  covered: "bg-[#e5f4de] font-bold text-[#386c24]",
  missing: "bg-red-50 font-bold text-red-800",
  guarded: "bg-amber-50 font-bold text-amber-900",
  na: "bg-zinc-50 text-zinc-400",
};

const LEGEND: { status: ReturnType<typeof displayStatus>; label: string }[] = [
  { status: "covered", label: "covered" },
  { status: "missing", label: "missing" },
  { status: "guarded", label: "guarded" },
  { status: "na", label: "not applicable" },
];

export function FaultMatrixTable({ snapshot }: { snapshot: FussMatrixSnapshot }) {
  const { matrix, synced_at, commit_sha } = snapshot;
  const [query, setQuery] = useState("");
  const [missingOnly, setMissingOnly] = useState(false);
  const [fault, setFault] = useState("all");

  const faults = fault === "all" ? matrix.faults : matrix.faults.filter(name => name === fault);
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return matrix.repos.filter(row => {
      if (needle && !row.name.toLowerCase().includes(needle)) return false;
      if (!missingOnly) return true;
      const columns = fault === "all" ? matrix.faults : [fault];
      return columns.some(column => row.cells[column] === "ready");
    });
  }, [fault, matrix.faults, matrix.repos, missingOnly, query]);

  function track(action: string, value: string) {
    captureFussEvent("fuss_matrix_filter", { action, value, path: "/fuss" });
  }

  return <section>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-3xl font-extrabold tracking-[-.055em] sm:text-4xl">Fault matrix</h2>
        <p className="mt-3 max-w-3xl leading-7 text-zinc-700">Coverage in <a className="underline" href={repo + "/tree/main/examples"}>example scenarios</a> on main. A covered cell means a scenario exercises that fault, regardless of its verdict. CLI status <span className="mono">ready</span> is shown as missing.</p>
      </div>
      <p className="mono rounded-full border bg-white px-4 py-2 text-xs text-zinc-600">
        synced {synced_at} · {commit_sha.slice(0, 7)}
      </p>
    </div>
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <label className="sr-only" htmlFor="fuss-matrix-search">Search repositories</label>
      <input id="fuss-matrix-search" value={query} onChange={event => setQuery(event.target.value)} onBlur={() => query && track("search", query)} placeholder="Search repo" className="rounded-full border bg-white px-4 py-2 text-sm" />
      <label className="inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-sm font-bold">
        <input type="checkbox" checked={missingOnly} onChange={event => { setMissingOnly(event.target.checked); track("missing_only", String(event.target.checked)); }} />
        missing only
      </label>
      <label className="sr-only" htmlFor="fuss-matrix-fault">Filter by fault</label>
      <select id="fuss-matrix-fault" value={fault} onChange={event => { setFault(event.target.value); track("fault", event.target.value); }} className="rounded-full border bg-white px-4 py-2 text-sm">
        <option value="all">All faults</option>
        {matrix.faults.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </div>
    <div className="mb-4 flex flex-wrap gap-3 text-sm">
      {LEGEND.map(item => <span key={item.status} className={`rounded-full px-3 py-1 ${CELL_CLASS[item.status]}`}>{item.label}</span>)}
    </div>
    <div tabIndex={0} role="region" aria-label="Scrollable target by fault table" className="relative overflow-auto rounded-2xl border bg-white">
      <table className="mono w-full text-center text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 bg-white px-3 text-left">Target</th>
            {faults.map(name => <th scope="col" className="min-w-16 p-3 align-bottom text-xs" key={name}><span className="inline-block rotate-180 [writing-mode:vertical-rl]">{name}</span></th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => <tr className="border-t" key={row.name}>
            <th scope="row" className="sticky left-0 bg-white p-3 text-left"><a className="hover:underline" href={repo + "/tree/main/examples/" + row.name}>{row.name}</a></th>
            {faults.map(name => {
              const raw = row.cells[name] as CellStatus;
              const status = displayStatus(raw);
              return <td key={name} title={raw === "guarded" ? GUARDED_TOOLTIP : status} className={CELL_CLASS[status]}>
                <span aria-hidden>{status === "covered" ? "✓" : status === "missing" ? "×" : status === "guarded" ? "◇" : "–"}</span>
                <span className="sr-only">{status}</span>
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </div>
    <p className="mt-3 text-sm text-zinc-600">{rows.length} of {matrix.repos.length} repositories</p>
  </section>;
}
