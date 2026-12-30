"use client";

import { useEffect, useId, useMemo, useState } from "react";
import type { EdgeStatus, FaultTimelineProps, NodeStatus, TimelineEdge, TimelineNode } from "@/lib/fuss/timeline-types";

const NODE_FILL: Record<NodeStatus, string> = {
  healthy: "#98da78",
  degraded: "#ffbd79",
  crashed: "#ffaf89",
  isolated: "#c4b5fd",
  paused: "#93c5fd",
};

const EDGE_STROKE: Record<EdgeStatus, string> = {
  ok: "#98da78",
  partitioned: "#ffaf89",
  delayed: "#ffbd79",
};

function layout(nodes: TimelineNode[]) {
  const count = Math.max(nodes.length, 1);
  const width = Math.max(360, count * 150);
  const height = 168;
  const positions = new Map(nodes.map((node, index) => {
    const x = ((index + 0.5) * width) / count;
    return [node.id, { x, y: 78 }];
  }));
  return { width, height, positions };
}

function edgePath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const pad = 46;
  return {
    x1: from.x + (dx / length) * pad,
    y1: from.y + (dy / length) * pad,
    x2: to.x - (dx / length) * pad,
    y2: to.y - (dy / length) * pad,
  };
}

function Diagram({ nodes, edges }: { nodes: TimelineNode[]; edges: TimelineEdge[] }) {
  const markerId = useId().replace(/:/g, "");
  const { width, height, positions } = useMemo(() => layout(nodes), [nodes]);
  const label = nodes.map(node => [node.label, node.role, node.status, node.storageState].filter(Boolean).join(" ")).join(", ");
  return <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto h-auto w-full" role="img" aria-label={label}>
    <defs>
      <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#dee5dc" />
      </marker>
    </defs>
    {edges.map(edge => {
      const from = positions.get(edge.from);
      const to = positions.get(edge.to);
      if (!from || !to) return null;
      const line = edgePath(from, to);
      return <line key={`${edge.from}-${edge.to}-${edge.status}`} {...line} stroke={EDGE_STROKE[edge.status]} strokeWidth="2.5" strokeDasharray={edge.status === "ok" ? undefined : "6 5"} markerEnd={`url(#${markerId})`} />;
    })}
    {nodes.map(node => {
      const point = positions.get(node.id);
      if (!point) return null;
      const color = NODE_FILL[node.status];
      return <g key={node.id} transform={`translate(${point.x} ${point.y})`} textAnchor="middle">
        <rect x="-58" y="-52" width="116" height="104" rx="16" stroke={color} fill={color} fillOpacity=".1" />
        <text y="-24" fontSize="13" className="mono" fill={color}>{node.label}</text>
        <text y="-4" fontSize="12" fontWeight="700" fill={color}>{node.status}</text>
        {node.role && <text y="16" fontSize="12" fill="#dee5dc">{node.role}</text>}
        {node.storageState && <text y="34" fontSize="11" fill="#bfceba">{node.storageState}</text>}
      </g>;
    })}
  </svg>;
}

export function FaultTimeline({ title, steps }: FaultTimelineProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const step = steps[index];
  const control = "rounded-full border border-white/40 px-3 py-2 text-sm disabled:opacity-30";

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!playing || reduceMotion || steps.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex(current => {
        if (current >= steps.length - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [playing, reduceMotion, steps.length]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPlaying(false);
        setIndex(current => Math.max(0, current - 1));
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setPlaying(false);
        setIndex(current => Math.min(steps.length - 1, current + 1));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steps.length]);

  if (!step) return null;

  return <figure tabIndex={0} className="rounded-3xl bg-[#171b16] p-5 text-white outline-none focus-visible:ring-2 focus-visible:ring-[#98da78] sm:p-7" aria-label={title}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-sm font-bold text-[#98da78]">{title}</p>
        <p className="mono mt-1 text-sm text-zinc-300">{step.timeLabel}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Previous step" className={control} disabled={!index} onClick={() => { setPlaying(false); setIndex(index - 1); }}>Prev</button>
        <span className="text-sm">{index + 1} / {steps.length}</span>
        <button type="button" aria-label="Next step" className={control} disabled={index === steps.length - 1} onClick={() => { setPlaying(false); setIndex(index + 1); }}>Next</button>
        <button type="button" className={control} disabled={reduceMotion} aria-pressed={playing} onClick={() => setPlaying(value => !value)}>
          {playing ? "Pause" : "Play"}
        </button>
      </div>
    </div>
    <div className="mt-4 flex flex-wrap gap-2">
      {step.activeFault && <span className="rounded-full bg-[#3a2a1c] px-3 py-1 text-xs font-bold text-[#ffbd79]">{step.activeFault}</span>}
      {step.verdict && <span className="rounded-full bg-[#3a221c] px-3 py-1 text-xs font-bold text-[#ffaf89]">{step.verdict}</span>}
    </div>
    <div className="my-5 overflow-x-auto">
      <Diagram nodes={step.nodes} edges={step.edges ?? []} />
    </div>
    <figcaption aria-live="polite">
      <strong>{step.title}</strong>
      <p className="mt-1 text-sm leading-6 text-zinc-300">{step.description}</p>
      {step.highlightNote && <p className="mt-3 text-sm leading-6 text-[#ffbd79]">{step.highlightNote}</p>}
    </figcaption>
    <div className="mt-4 flex flex-wrap gap-2">
      {steps.map((item, stepIndex) =>
        <button key={item.id} type="button" aria-label={`Step ${stepIndex + 1}: ${item.title}`} aria-current={stepIndex === index ? "step" : undefined} onClick={() => { setPlaying(false); setIndex(stepIndex); }} className={`rounded-full px-3 py-1 text-xs font-bold ${stepIndex === index ? "bg-[#98da78] text-[#171b16]" : "border border-white/30 text-zinc-200"}`}>
          {stepIndex + 1}
        </button>)}
    </div>
  </figure>;
}
