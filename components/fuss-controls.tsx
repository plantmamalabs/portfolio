"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowRight, Copy } from "lucide-react";

export function captureFussEvent(name: string, props: Record<string, string | undefined>) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  import("posthog-js").then(({default: ph}) => {
    if (!ph.__loaded) ph.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      capture_pageview: false, autocapture: false, disable_session_recording: true,
    });
    ph.capture(name, props, { send_instantly: true, transport: "sendBeacon" });
  });
}

export function FussAnalytics() {
  const path = usePathname();
  const previous = useRef("");
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key) return;
    const client = import("posthog-js").then(({default: ph}) => {
      if (!ph.__loaded) ph.init(key, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
        capture_pageview: false, autocapture: false, disable_session_recording: true,
      });
      return ph;
    });
    if (previous.current !== path) {
      previous.current = path;
      const url = location.href;
      client.then(ph => ph.capture("$pageview", { $current_url: url }));
    }
    function click(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link) return;
      const target = link.dataset.trophy;
      const writeup = link.dataset.writeup;
      const name = target ? "fuss_trophy_click" :
        writeup ? "fuss_writeup_click" :
        link.href.startsWith("mailto:") && link.href.includes("reliability") ? "fuss_reliability_click" :
        link.href === "https://github.com/kriyanshii/fuss" ? "fuss_github_click" : null;
      if (name) client.then(ph => ph.capture(name, { target: target ?? writeup, path, href: link.href }, { send_instantly: true, transport: "sendBeacon" }));
    }
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [path]);
  return null;
}

export function Commands({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy");
  return <div className="min-w-0 rounded-2xl bg-[#171b16] p-5 text-white">
    <div className="mb-3 flex items-center justify-between text-xs">
      <span className="mono uppercase tracking-widest">Shell</span>
      <button className="flex items-center gap-2 rounded-full border border-white/30 px-3 py-2" aria-live="polite" onClick={async () => {
        try { await navigator.clipboard.writeText(text); setLabel("Copied"); }
        catch { setLabel("Select text to copy"); }
      }}><Copy size={14}/>{label}</button>
    </div>
    <pre className="mono overflow-auto text-sm leading-7 text-[#c1f5ad]"><code>{text}</code></pre>
  </div>;
}

type Step = { time: string; action: string; detail: string; nodes: { name: string; state: string; disk?: string; cache?: string }[] };

export function FaultTimeline({ steps }: { steps: Step[] }) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const width = step.nodes.length * 140;
  const control = "rounded-full border border-white/40 p-3 disabled:opacity-30";
  return <figure className="rounded-3xl bg-[#171b16] p-5 text-white sm:p-7">
    <div className="flex items-center justify-between">
      <span className="mono text-sm text-[#98da78]">{step.time}</span>
      <div className="flex items-center gap-3 text-sm">
        <button aria-label="Previous step" className={control} disabled={!index} onClick={() => setIndex(index-1)}><ArrowLeft size={16}/></button>
        {index+1} / {steps.length}
        <button aria-label="Next step" className={control} disabled={index===steps.length-1} onClick={() => setIndex(index+1)}><ArrowRight size={16}/></button>
      </div>
    </div>
    <div className="my-5 overflow-auto">
      <svg viewBox={`0 0 ${width} 126`} className="mx-auto w-full max-w-lg" style={{minWidth: step.nodes.length*80}} role="img" aria-label={step.nodes.map(n=>[n.name,n.state,n.disk,n.cache].join(" ")).join(", ")}>
        {step.nodes.map(({name,state,disk,cache},i) => {
          const color = state==="Offline" ? "#ffaf89" : state==="Leader" ? "#98da78" : "#dee5dc";
          return <g key={name} transform={`translate(${i*140+70} 0)`} textAnchor="middle" fill={color}>
            <rect className="motion-safe:transition-colors duration-500" x="-65" y="5" width="130" height="116" rx="14" stroke={color} fill={color} fillOpacity=".08"/>
            <text y="34" fontSize="15" className="mono">{name}</text>
            <text y="63" fontWeight="bold">{state}</text>
            <circle cy="90" r={disk || cache ? 0 : 6} className="motion-safe:transition-all duration-500"/>
            <text y="85" fontSize="13">{disk && 'Disk '+disk}</text>
            <text y="104" fontSize="13">{cache && 'Cache '+cache}</text>
          </g>;
        })}
      </svg>
    </div>
    <figcaption aria-live="polite"><strong>{step.action}</strong><p className="mt-1 text-sm leading-6 text-zinc-300">{step.detail}</p></figcaption>
    <div className="mt-4 flex gap-2">{steps.map((s,i)=><button key={s.time} aria-label={s.action} aria-current={i===index?"step":undefined} onClick={()=>setIndex(i)} className="flex-1 py-3"><span className={`block h-1 rounded-full transition-colors ${i<=index?"bg-[#98da78]":"bg-white/20"}`}/></button>)}</div>
  </figure>;
}
