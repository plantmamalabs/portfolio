export const repo = "https://github.com/kriyanshii/fuss";
export const docs = repo + "/tree/main/docs";
export const trophy = repo + "/blob/main/docs/trophy-case.md";
export const blog = "https://kriyanshii.github.io/blog/";

export type Finding = {
  reportedAt: number | null;
  project: string;
  summary: string;
  url: string;
  label: string;
  status: string;
  repro: string | null;
};

export function parseFindings(markdown: string) {
  const lines = markdown.split(/\r?\n/);
  const cells = (line: string) => line.trim().slice(1, -1).split(/(?<!\\)\|/).map(s => s.trim());
  const required = ["Project", "Issue", "Status", "Repro", "What broke"];
  const start = lines.findIndex(line => line.startsWith("|") && required.every(name => cells(line).includes(name)));
  if (start < 0) throw new Error("Missing Fuss scoreboard columns");
  const headers = cells(lines[start]);
  const dateColumn = headers.find(name => /^(date|reported(?: on| at| date)?|date reported|found(?: on| at)?|discovered(?: on| at)?)$/i.test(name));
  const findings: Finding[] = [];
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith("|")) break;
    const values = cells(line);
    const row = Object.fromEntries(headers.map((name, i) => [name, values[i]]));
    const issue = row.Issue?.match(/^\[(#\d+)\]\((https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/\d+)\)$/);
    if (!issue || values.length !== headers.length || !row.Project || !row["What broke"] ||
        !["Fixed", "Reported"].includes(row.Status) || !/^(?:\u2014|\d+\/\d+)$/.test(row.Repro)) {
      throw new Error("Unrecognized Fuss scoreboard row: " + line);
    }
    const date = dateColumn ? row[dateColumn].replaceAll("`", "") : "";
    const timestamp = /^\d{4}-\d{2}-\d{2}(?:$|T| )/.test(date) ? Date.parse(date) : NaN;
    findings.push({
      reportedAt: Number.isFinite(timestamp) ? timestamp : null,
      project: row.Project.replace(/ v?\d+\.\S+$/, ""),
      summary: row["What broke"].replace(/\u2014/g, ", ").replaceAll("`", "").replaceAll("\\|", "|"),
      url: issue[2], label: issue[1], status: row.Status,
      repro: row.Repro === "\u2014" ? null : row.Repro,
    });
  }
  const reported = findings.length;
  const projects = new Set(findings.map(row => row.project.toLowerCase())).size;
  const fixed = findings.filter(row => row.status === "Fixed").length;
  const headline = markdown.match(/(\d+) bugs reported across (\d+) projects, (\d+) fixed/);
  if (!reported || new Set(findings.map(row => row.url)).size !== reported ||
      headline?.slice(1).join("/") !== [reported, projects, fixed].join("/")) {
    throw new Error("Fuss scoreboard contains duplicate issues or disagrees with its headline");
  }
  const ordered = sortFindings(findings);
  return { reported, projects, fixed, findings: ordered, latest: ordered.slice(0, 5), earlier: ordered.slice(5) };
}

function sortFindings(findings: Finding[]) {
  const ordered = [...findings];
  // Stable sort keeps ties and undated rows in their original upstream order.
  if (ordered.some(row => row.reportedAt !== null)) {
    ordered.sort((a, b) => (b.reportedAt ?? -Infinity) - (a.reportedAt ?? -Infinity));
  }
  return ordered;
}

async function issueCreatedAt(url: string) {
  const match = url.match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/issues\/(\d+)$/);
  if (!match) throw new Error("Unrecognized Fuss issue URL: " + url);
  const response = await fetch(url, {
    headers: {
      "User-Agent": "plantmamalabs-fuss",
      "X-Site-Build": process.env.FUSS_BUILD_ID ?? "source-check",
    },
    next: { revalidate: 43200 },
  });
  if (!response.ok) throw new Error(`GitHub issue ${url} returned ${response.status}`);
  const createdAt = (await response.text()).match(/"locked":(?:true|false),"viewerCanComment":(?:true|false),"databaseId":\d+,"createdAt":"([^"]+)"/)?.[1];
  const created = createdAt ? Date.parse(createdAt) : NaN;
  if (!Number.isFinite(created)) throw new Error(`GitHub issue ${url} is missing created_at`);
  return created;
}

export async function withFindingDates(parsed: { reported: number; projects: number; fixed: number; findings: Finding[] }) {
  const findings = parsed.findings.every(row => row.reportedAt === null)
    ? await Promise.all(parsed.findings.map(async row => ({ ...row, reportedAt: await issueCreatedAt(row.url) })))
    : parsed.findings;
  const ordered = sortFindings(findings);
  return { reported: parsed.reported, projects: parsed.projects, fixed: parsed.fixed, latest: ordered.slice(0, 5), earlier: ordered.slice(5) };
}

export function parseQuickstart(readme: string) {
  const blocks = Array.from(readme.matchAll(/^```(?:bash|sh)\r?\n([\s\S]*?)^```/gm), m => m[1].trim());
  const demo = blocks.find(block => block.includes("examples/toykv/toykv.yaml"));
  const run = demo?.split(/\r?\n/).find(line => /^(?:\.\/fuss|fuss|go run \.) .*examples\/toykv\/toykv\.yaml/.test(line));
  if (!run) throw new Error("Check Fuss README quickstart format");
  return [
    `git clone ${repo}.git`,
    "cd fuss",
    "go build -o toykv ./examples/toykv",
    run.replace(/^(?:\.\/)?fuss /, "go run . "),
  ].join("\n");
}

async function source(file: string) {
  const response = await fetch("https://raw.githubusercontent.com/kriyanshii/fuss/main/" + file, {
    // Separate deploys must not reuse Vercel's persistent fetch cache.
    headers: { "X-Site-Build": process.env.FUSS_BUILD_ID ?? "source-check" },
    next: { revalidate: 43200 },
  });
  if (!response.ok) throw new Error(`Fuss ${file} returned ${response.status}`);
  return response.text();
}

export const getFindings = async () => withFindingDates(parseFindings(await source("docs/trophy-case.md")));
export const getQuickstart = async () => parseQuickstart(await source("README.md"));
