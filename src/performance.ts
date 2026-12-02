import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { summarise } from "./lib/performance.ts";
import type { LighthouseResult } from "./lib/performance.ts";

const USAGE = `Usage: performance.mjs --url https://example.com/page [--runs 3] [--desktop] [--out file.json]
Runs Lighthouse (downloaded with npx on first use) in headless Chrome and reports the median
of the runs. This is a lab test from this machine, not data from real visitors.`;

// Pinned to a major version so a new Lighthouse release cannot change the output unannounced.
const LIGHTHOUSE = "lighthouse@13";

const { values } = parseArgs({
  options: {
    url: { type: "string" },
    runs: { type: "string" },
    desktop: { type: "boolean", default: false },
    out: { type: "string" },
  },
});

const parse = (address: string | undefined): URL | null => {
  try {
    return new URL(address ?? "");
  } catch {
    return null;
  }
};
const target = parse(values.url);
const runs = values.runs === undefined ? 3 : Number(values.runs);
if (
  !target ||
  !/^https?:$/.test(target.protocol) ||
  !Number.isInteger(runs) ||
  runs < 1 ||
  runs > 5
) {
  console.error(USAGE);
  process.exit(2);
}

const results: LighthouseResult[] = [];
for (let i = 0; i < runs; i++) {
  // Arguments are passed as a list, never through a shell, so the address cannot inject a command.
  const run = spawnSync(
    "npx",
    [
      "--yes",
      LIGHTHOUSE,
      target.href,
      "--only-categories=performance",
      "--output=json",
      "--output-path=stdout",
      "--quiet",
      "--chrome-flags=--headless=new",
      ...(values.desktop ? ["--preset=desktop"] : []),
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 180_000 },
  );
  if (run.error || run.status !== 0) {
    const reason = `${run.error?.message ?? ""}\n${run.stderr ?? ""}`;
    console.error(
      /chrome/i.test(reason) && /not found|no chrome|unable to find|ENOENT/i.test(reason)
        ? "Performance not measured: Lighthouse needs Google Chrome installed on this machine."
        : `Performance not measured: Lighthouse did not finish.\n${reason.trim().slice(0, 600)}`,
    );
    process.exit(1);
  }
  try {
    results.push(JSON.parse(run.stdout) as LighthouseResult);
  } catch {
    console.error("Performance not measured: Lighthouse returned something that was not JSON.");
    process.exit(1);
  }
}

const summary = summarise(target.href, values.desktop ? "desktop" : "mobile", results);
const json = `${JSON.stringify(summary, null, 2)}\n`;
if (values.out) writeFileSync(values.out, json);
process.stdout.write(json);
