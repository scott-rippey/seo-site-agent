import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { runChecks } from "./lib/checks.ts";
import { collect, directorySource, liveSource } from "./lib/collect.ts";
import type { AuditOutput } from "./lib/types.ts";

const USAGE = `Usage:
  audit-site.mjs --url https://example.com [--max-pages 200] [--out findings.json]
  audit-site.mjs --dir path/to/built/html   [--max-pages 200] [--out findings.json]
  --competitor   someone else's site: obey robots.txt, slower, 50 pages at most`;

const { values } = parseArgs({
  options: {
    url: { type: "string" },
    dir: { type: "string" },
    out: { type: "string" },
    "max-pages": { type: "string" },
    competitor: { type: "boolean", default: false },
  },
});

if (!values.url === !values.dir) {
  console.error(USAGE);
  process.exit(2);
}

const requested = Number(values["max-pages"] ?? 200);
const maxPages = values.competitor ? Math.min(requested, 50) : requested;
const source = values.url
  ? liveSource(new URL(values.url).origin, values.competitor ? 1000 : 150)
  : directorySource(values.dir ?? "");
const input = await collect(source, { maxPages, respectRobots: values.competitor });

const notRun: string[] = [];
if (input.mode === "directory") {
  notRun.push(
    "Redirects, status codes, http to https, www handling, and the missing-page check: these need a live site.",
  );
}
if (input.truncated)
  notRun.push(`Stopped at ${maxPages} addresses; the rest of the site was not checked.`);
notRun.push("Performance, and anything that needs JavaScript to run: not part of this script.");

const output: AuditOutput = {
  schema: 1,
  tool: "seo-site-agent audit-site",
  origin: input.origin,
  mode: input.mode,
  pagesChecked: [...input.pages.keys()].sort(),
  truncated: input.truncated,
  notRun,
  findings: runChecks(input),
};

const json = `${JSON.stringify(output, null, 2)}\n`;
if (values.out) {
  writeFileSync(values.out, json);
  const count = (severity: string) => output.findings.filter((f) => f.severity === severity).length;
  console.log(
    `${output.pagesChecked.length} pages checked. Findings: ${count("high")} high, ${count("medium")} medium, ${count("low")} low, ${count("info")} info. Written to ${values.out}`,
  );
} else {
  process.stdout.write(json);
}
