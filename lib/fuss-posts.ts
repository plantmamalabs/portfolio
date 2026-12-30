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
}, {
  slug: "vaults3-66",
  target: "VaultS3",
  fault: "Power cut",
  verdict: "LOST WRITE",
  title: "VaultS3 #66 lost acknowledged uploads after a power cut",
  description: "VaultS3 returned HTTP 200, then a crashfs power_cut dropped unsynced directory entries. After restart the acknowledged object was gone.",
  tags: ["vaults3", "power_cut", "crashfs"],
  status: "published",
  kind: "finding",
}, {
  slug: "icefiredb-durability",
  target: "IceFireDB",
  fault: "Power cut",
  verdict: "NONLINEARIZABLE",
  title: "IceFireDB lost acknowledged keys after a power cut",
  description: "A single-node crashfs power_cut rolled IceFireDB Raft storage back to index zero. Confirmed keys disappeared.",
  tags: ["icefiredb", "power_cut", "crashfs"],
  status: "published",
  kind: "finding",
}, {
  slug: "t4-data-loss",
  target: "t4 v1.7.0",
  fault: "Leader disk replacement",
  verdict: "NONLINEARIZABLE",
  title: "t4 lost confirmed writes after leader disk replacement",
  description: "After kill_node and an emptied leader data directory, seed 2 replayed NONLINEARIZABLE 6/10. This is a pre-rulebook finding.",
  tags: ["t4", "kill_node", "pre-rulebook"],
  status: "published",
  kind: "finding",
}];

export const getPost = (slug: string) => posts.find(post => post.slug === slug);
