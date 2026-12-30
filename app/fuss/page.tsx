import { Commands } from "@/components/fuss-controls";
import { TrophyCase } from "@/components/fuss-evidence";
import { FaultMatrixTable } from "@/components/fuss/FaultMatrixTable";
import { posts } from "@/lib/fuss-posts";
import { loadFussMatrix } from "@/lib/fuss/matrix";
import type { Metadata } from "next";
import { ArrowUpRight, Network, HardDrive, ListChecks } from "lucide-react";
import { FussSignal } from "@/components/fuss-signal";
import { Button } from "@/components/ui/button";
import { blog, docs, getFindings, getQuickstart, repo, trophy } from "@/lib/fuss";

const title = "Fuss, by Kriyanshi Shah | Distributed systems fault injection";
const description = "Test real binaries on a laptop with network cuts, crashes, power cuts and disk errors. Fuss checks whether acknowledged writes survive, without root or VMs.";
export const metadata: Metadata = {
  title: { absolute: title }, description,
  alternates: { canonical: "/fuss" },
  openGraph: { title, description, url: "/fuss", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

const mechanisms = [
  { Icon: Network, title: "Network cuts", copy: "A userspace TCP proxy cuts connections between nodes.", path: "cli-and-faults.md#network-faults" },
  { Icon: HardDrive, title: "Power loss", copy: "Rootless crashfs uses Linux FUSE to drop writes that never reached disk.", path: "cli-and-faults.md#crashfs-power-cut-faults" },
  { Icon: ListChecks, title: "Correctness", copy: "Porcupine checks the recorded reads and writes for linearizability.", path: "verdicts.md#verdicts" },
];
const heading = "text-3xl font-extrabold tracking-[-.055em] sm:text-4xl";
const sourceLink = "font-bold text-[#386c24] underline decoration-[#a4c695] underline-offset-4 hover:decoration-current";

export default async function Fuss() {
  const [{ reported, projects, fixed, latest, earlier }, commands] = await Promise.all([getFindings(), getQuickstart()]);
  return <>
    <section className="grid-bg border-b px-5 py-16 lg:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div className="min-w-0">
          <h1 className="text-6xl font-extrabold tracking-[-.07em] sm:text-8xl">Fuss</h1>
          <a href={repo} className={`mt-4 inline-block ${sourceLink}`}>Built by Kriyanshi Shah</a>
          <p className="my-7 text-lg leading-8 text-zinc-700">Fuss breaks real distributed systems on a laptop with network cuts, crashes, power cuts and disk errors, then checks that every acknowledged write survived.</p>
          <div className="flex flex-wrap gap-2">
            <Button href={repo}>GitHub</Button>
            <Button href={docs} variant="light">Read the docs</Button>
            <Button href={"/fuss/"+posts[0].slug} variant="light">SeaweedFS trace</Button>
          </div>
          <div className="mt-6">
            <Commands text={commands} />
            <p className="mt-3 text-sm">Requires Git and Go 1.26+. The demo catches a lost write and exits with code 1.</p>
          </div>
        </div>
        <a href={trophy} className="group rounded-[2rem] bg-[#171b16] p-6 text-white shadow-soft sm:p-9">
          <div className="mono mb-6 flex justify-between text-xs uppercase tracking-widest text-zinc-300">Upstream reports <ArrowUpRight size={18}/></div>
          <FussSignal />
          <div className="mt-6 flex justify-between gap-3 border-t border-white/20 pt-6">
            {[[reported,"Bugs reported"],[projects,"Projects"],[fixed,"Fixed"]].map(([value,label]) =>
              <span key={label} className="text-sm text-zinc-200"><strong className="mb-2 block text-4xl tracking-tight text-[#98da78] group-hover:underline sm:text-5xl">{value}</strong>{label}</span>)}
          </div>
        </a>
      </div>
    </section>
    <div className="mx-auto max-w-6xl space-y-20 px-5 py-16 xl:px-0">
      <a href={"/fuss/"+posts[0].slug} data-trophy={posts[0].target} data-writeup={posts[0].slug} className="block rounded-3xl bg-[#e9f3e4] p-7 hover:bg-[#dcedd4]">
        <span className="mono text-sm text-[#386c24]">DEMO TRACE · {posts[0].verdict}</span>
        <h2 className="my-3 text-2xl font-bold tracking-tight">{posts[0].title} →</h2>
        <p>{posts[0].description}</p>
      </a>
      <div id="trophy-case"><TrophyCase /></div>
      <div id="fault-matrix"><FaultMatrixTable snapshot={loadFussMatrix()} /></div>
      <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className={heading}>Latest finds</h2><Button href={trophy} variant="light">See all bugs</Button>
        </div>
        <ul className="divide-y rounded-3xl border bg-white px-5 sm:px-8">
          {latest.map(row => <li key={row.url}>
            <a href={row.url} className="grid grid-cols-[1fr_auto] items-center gap-3 py-5 hover:text-[#386c24] md:grid-cols-[1fr_3fr_7rem_6rem]">
              <strong>{row.project}</strong>
              <span className="col-span-2 row-start-2 md:col-auto md:row-auto">{row.summary}</span>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${row.status === "Fixed" ? "bg-[#e5f4de] text-[#386c24]" : "bg-amber-50 text-amber-900"}`}>{row.status}</span>
              <span className="mono flex items-center gap-1 text-sm md:justify-end">{row.label}<ArrowUpRight size={16}/></span>
            </a>
          </li>)}
        </ul>
        <p className="mt-4 text-sm text-zinc-600">Status and replay counts come from the <a className={sourceLink} href={trophy}>trophy case</a>.</p>
        {earlier.length > 0 && <div className="mt-8">
          <h3 className="mb-3 font-bold">Earlier reports</h3>
          <ul className="flex flex-wrap gap-2">
            {earlier.map(row => <li key={row.url}>
              <a className="inline-block rounded-full border bg-white px-4 py-2 text-sm hover:border-plant" href={row.url}>
                {row.project} {row.label}{row.repro && <span className="text-[#386c24]"> ({row.repro})</span>}
              </a>
            </li>)}
          </ul>
        </div>}
      </section>
      <section>
        <h2 className={heading}>How it works</h2>
        <ul className="mt-7 grid gap-7 md:grid-cols-3">{mechanisms.map(({Icon,title,copy,path}) =>
          <li key={path}><Icon className="mb-4 text-[#488432]"/><a href={repo + "/blob/main/docs/" + path} className={sourceLink}>{title}</a><p className="mt-2 leading-7 text-zinc-600">{copy}</p></li>)}</ul>
      </section>
      <section className="grid justify-items-start gap-5">
        <h2 className={heading}>Writing</h2>
        {posts.map(post =>
          <a key={post.slug} className={sourceLink} data-writeup={post.slug} href={"/fuss/"+post.slug}>
            {post.title} <span className="mono text-sm font-medium text-zinc-600">({post.status} · {post.tags.join(", ")})</span>
          </a>)}
        <a className={sourceLink} href={blog + "fuss-t4-data-loss-bug"}>How Fuss found a data-loss bug in t4</a>
        <a className={sourceLink} href={blog + "three-ways-chaos-tests-lie"}>Three ways chaos tests lie in CI</a>
      </section>
      <section className="rounded-[2rem] bg-[#e9f3e4] p-7 sm:p-12">
        <h2 className={heading}>Reliability check for your system</h2>
        <p className="my-6 max-w-3xl leading-7">PlantMamaLabs tests how your cloud platform handles failures. Get a written report with replay seeds for the failures we find.</p>
        <div className="flex flex-wrap gap-3">
          <Button href="mailto:plantmamalabs@gmail.com?subject=Fuss%20reliability%20check">Request a reliability check</Button>
          <Button href="/services" variant="light">Cloud &amp; platform services</Button>
        </div>
      </section>
    </div>
  </>;
}
