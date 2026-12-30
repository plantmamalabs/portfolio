export type FussPost = {
  slug: string;
  target: string;
  fault: string;
  verdict: string;
  title: string;
  description: string;
  tags: string[];
  status: "published" | "scaffold";
  kind: "finding" | "talk";
};

export const posts: FussPost[] = [{
  slug: "seaweedfs-455-raft",
  target: "SeaweedFS 4.55",
  fault: "Leader restart",
  verdict: "UNAVAILABLE",
  title: "Why SeaweedFS 4.55 stopped confirming uploads during failover",
  description: "One leader restart, 11 uploads and zero confirmations in five seconds. Follow the Fuss trace through the Raft election and upstream fix.",
  tags: ["seaweedfs", "raft", "kill_node"],
  status: "published",
  kind: "finding",
}];

export const getPost = (slug: string) => posts.find(post => post.slug === slug);
