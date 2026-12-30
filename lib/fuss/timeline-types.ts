export type NodeStatus = "healthy" | "degraded" | "crashed" | "isolated" | "paused";
export type EdgeStatus = "ok" | "partitioned" | "delayed";

export type TimelineNode = {
  id: string;
  label: string;
  role?: string;
  status: NodeStatus;
  storageState?: string;
};

export type TimelineEdge = {
  from: string;
  to: string;
  status: EdgeStatus;
};

export type TimelineStep = {
  id: string;
  timeLabel: string;
  title: string;
  description: string;
  activeFault?: string;
  verdict?: string;
  nodes: TimelineNode[];
  edges?: TimelineEdge[];
  highlightNote?: string;
};

export type FaultTimelineProps = {
  title: string;
  steps: TimelineStep[];
};
