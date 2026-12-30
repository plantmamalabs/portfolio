import type { TimelineStep } from "@/lib/fuss/timeline-types";

// Recorded SeaweedFS 4.55 seed-2 sequence from the published failover trace.
// The harness fault is kill_node of the master leader, not crashfs.
export const seaweedfsRaftTimeline: { title: string; steps: TimelineStep[] } = {
  title: "SeaweedFS 4.55 Raft failover after kill_node",
  steps: [
    {
      id: "agree",
      timeLabel: "0 s",
      title: "Three masters agree",
      description: "The master on port 23565 leads. Clients write through all three filers.",
      nodes: [
        { id: "m0", label: "23565", role: "Leader", status: "healthy" },
        { id: "m1", label: "23571", role: "Follower", status: "healthy" },
        { id: "m2", label: "Peer", role: "Follower", status: "healthy" },
      ],
      edges: [
        { from: "m0", to: "m1", status: "ok" },
        { from: "m0", to: "m2", status: "ok" },
        { from: "m1", to: "m2", status: "ok" },
      ],
    },
    {
      id: "kill",
      timeLabel: "25.04 s",
      title: "kill_node · node_0",
      description: "The leader process dies. Both surviving masters see EOF. Fuss starts the process again two seconds later.",
      activeFault: "kill_node",
      nodes: [
        { id: "m0", label: "23565", role: "Leader", status: "crashed" },
        { id: "m1", label: "23571", role: "Follower", status: "healthy" },
        { id: "m2", label: "Peer", role: "Follower", status: "healthy" },
      ],
      edges: [
        { from: "m0", to: "m1", status: "partitioned" },
        { from: "m0", to: "m2", status: "partitioned" },
        { from: "m1", to: "m2", status: "ok" },
      ],
    },
    {
      id: "recover",
      timeLabel: "29.001–34.001 s",
      title: "heal_all · recovery check",
      description: "Volumes keep contacting the old address. Heartbeats return ‘Not current leader’. All 11 uploads lack confirmation.",
      activeFault: "heal_all",
      verdict: "UNAVAILABLE",
      highlightNote: "The five-second availability check belongs to the harness. SeaweedFS makes no five-second guarantee in the failover guide.",
      nodes: [
        { id: "m0", label: "23565", role: "Restarted", status: "degraded" },
        { id: "m1", label: "23571", role: "Waiting", status: "degraded" },
        { id: "m2", label: "Peer", role: "Waiting", status: "degraded" },
      ],
      edges: [
        { from: "m1", to: "m0", status: "delayed" },
        { from: "m2", to: "m0", status: "delayed" },
        { from: "m1", to: "m2", status: "ok" },
      ],
    },
    {
      id: "elect",
      timeLabel: "≈35.5 s",
      title: "A survivor wins the election",
      description: "10.4 seconds after EOF, port 23571 takes over. The new leader registers all three volumes within another second.",
      nodes: [
        { id: "m0", label: "23565", role: "Follower", status: "healthy" },
        { id: "m1", label: "23571", role: "Leader", status: "healthy" },
        { id: "m2", label: "Peer", role: "Follower", status: "healthy" },
      ],
      edges: [
        { from: "m1", to: "m0", status: "ok" },
        { from: "m1", to: "m2", status: "ok" },
        { from: "m0", to: "m2", status: "ok" },
      ],
    },
    {
      id: "filers",
      timeLabel: "36.407 s",
      title: "All three filers agree",
      description: "Read-backs succeed for k0, k1 and k2. The five-second availability check has already failed.",
      verdict: "UNAVAILABLE",
      nodes: [
        { id: "f0", label: "Filer 0", role: "Matches", status: "healthy" },
        { id: "f1", label: "Filer 1", role: "Matches", status: "healthy" },
        { id: "f2", label: "Filer 2", role: "Matches", status: "healthy" },
      ],
      edges: [
        { from: "f0", to: "f1", status: "ok" },
        { from: "f1", to: "f2", status: "ok" },
      ],
    },
  ],
};
