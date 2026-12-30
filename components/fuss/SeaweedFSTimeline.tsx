"use client";

import { FaultTimeline } from "@/components/fuss/FaultTimeline";
import { seaweedfsRaftTimeline } from "@/lib/fuss/seaweedfs-timeline";

export function SeaweedFSTimeline() {
  return <FaultTimeline title={seaweedfsRaftTimeline.title} steps={seaweedfsRaftTimeline.steps} />;
}
