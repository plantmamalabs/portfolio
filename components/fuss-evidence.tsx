import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { repo } from "@/lib/fuss";
import { posts } from "@/lib/fuss-posts";
import matrix from "@/content/fuss/matrix.json";

const featured = posts[0];
const reports = [
  { ...featured, summary: "None of 11 uploads received confirmation in five seconds.", issue: "seaweedfs/seaweedfs/issues/14305", fix: "seaweedfs/raft/pull/22", label: "raft#22" },
  { slug: "vaults3-66", target: "VaultS3 · 1794fa5c", fault: "Power cut", verdict: "LOST WRITE", summary: "An upload returned HTTP 200. After restart, the same object returned 404.", issue: "Kodiqa-Solutions/VaultS3/issues/66", fix: "Kodiqa-Solutions/VaultS3/commit/043273d3", label: "043273d3" },
  { slug: "icefiredb-durability", target: "IceFireDB 1.0.0-rc.1", fault: "Power cut", verdict: "NONLINEARIZABLE", summary: "Raft storage rolled back to index zero. Confirmed keys disappeared.", issue: "IceFireDB/IceFireDB/issues/1082", fix: "IceFireDB/IceFireDB/pull/1083", label: "#1083" },
  { slug: "t4-data-loss", target: "t4 v1.7.0", fault: "Leader disk replacement", verdict: "NONLINEARIZABLE", summary: "The returning leader made followers discard confirmed writes in 6 of 10 replays.", issue: "t4db/t4/issues/484", fix: "t4db/t4/pull/487", label: "#487" },
];

export function TrophyCase() {
  return <section>
    <h2 className="text-4xl font-extrabold tracking-tight">Trophy case</h2>
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      {reports.map(r => {
        const writeup = "slug" in r ? r.slug : undefined;
        return <article key={r.issue} className="relative flex flex-col rounded-3xl border bg-white p-6 hover:border-[#488432]">
        <p className="mono text-xs font-bold text-[#914219]">{r.verdict}</p>
        <h3 className="my-2 text-2xl font-bold tracking-tight">
          {writeup
            ? <Link data-trophy={r.target} data-writeup={writeup} className="after:absolute after:inset-0" href={"/fuss/"+writeup}>{r.target}</Link>
            : <a data-trophy={r.target} className="after:absolute after:inset-0" href={"https://github.com/"+r.issue}>{r.target}</a>}
        </h3>
        <p className="text-sm font-bold text-[#386c24]">{r.fault}</p>
        <p className="my-4 flex-1 leading-7 text-zinc-700">{r.summary}</p>
        <div className="flex flex-wrap items-center gap-4 border-t pt-4 text-sm font-bold">
          <a data-trophy={r.target} className="relative inline-flex items-center gap-1" href={"https://github.com/"+r.issue}>Issue #{r.issue.split("/").pop()} <ArrowUpRight size={15}/></a>
          <a data-trophy={r.target} className="relative underline underline-offset-4" href={"https://github.com/"+r.fix}>Fix {r.label}</a>
          {writeup && <Link data-trophy={r.target} data-writeup={writeup} className="relative text-[#386c24]" href={"/fuss/"+writeup}>Full trace →</Link>}
        </div>
      </article>;
      })}
    </div>
  </section>;
}

const symbols: Record<string,string> = {covered:"✓",ready:"○",guarded:"◇",na:"–"};
export function FaultMatrix() {
  const { faults, repos } = matrix;
  return <section>
    <h2 className="text-3xl font-extrabold tracking-tight">Fault matrix</h2>
    <p className="my-4 leading-7 text-zinc-700">Coverage in <a className="underline" href={repo+"/tree/main/examples"}>example scenarios</a> on main. A check means a scenario exercises that fault, regardless of its verdict.</p>
    <div className="mb-4 flex flex-wrap gap-4 text-sm">{Object.entries(symbols).map(([label,s])=><span key={label}>{s} {label==="na"?"not applicable":label}</span>)}</div>
    <div tabIndex={0} role="region" aria-label="Scrollable target by fault table" className="relative overflow-auto rounded-2xl border bg-white">
      <table className="mono w-full text-center text-sm">
        <thead><tr><th className="sticky left-0 bg-white px-3 text-left">Target</th>{faults.map(f=><th scope="col" className="min-w-16 p-3 align-bottom text-xs" key={f}><span className="inline-block rotate-180 [writing-mode:vertical-rl]">{f}</span></th>)}</tr></thead>
        <tbody>{repos.map(row=><tr className="border-t" key={row.name}>
          <th scope="row" className="sticky left-0 bg-white p-3 text-left"><a className="hover:underline" href={repo+"/tree/main/examples/"+row.name}>{row.name}</a></th>
          {faults.map(f=>{
            const status = (row.cells as Record<string,string>)[f];
            return <td key={f} title={status} className={status==="covered"?"bg-[#e5f4de] font-bold text-[#386c24]":"text-zinc-600"}><span aria-hidden>{symbols[status]}</span><span className="sr-only">{status}</span></td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
