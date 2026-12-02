import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { mixedDestinations, runFailure, summarise } from "./lib/performance.ts";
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

// On Windows npx is a .cmd file, which Node only runs through the command shell. The shell
// gives several characters a meaning of its own, so an address containing any of them is
// refused there instead of being quoted and hoped for.
const windows = process.platform === "win32";
if (windows && /[&|<>^%"!\s]/.test(target.href)) {
  console.error(
    "Performance not measured: on Windows this address contains characters the command shell would misread. Test a simpler address for the same page.",
  );
  process.exit(1);
}

const notMeasured = (reason: string): never => {
  console.error(`Performance not measured: ${reason}`);
  process.exit(1);
};

const results: LighthouseResult[] = [];
for (let i = 0; i < runs; i++) {
  // Arguments are passed as a list. Off Windows no shell is involved at all.
  const run = spawnSync(
    windows ? "npx.cmd" : "npx",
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
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 180_000, shell: windows },
  );
  if (run.error || run.status !== 0) {
    const reason = `${run.error?.message ?? ""}\n${run.stderr ?? ""}`;
    notMeasured(
      /chrome/i.test(reason) && /not found|no chrome|unable to find|ENOENT/i.test(reason)
        ? "Lighthouse needs Google Chrome installed on this machine."
        : `Lighthouse did not finish.\n${reason.trim().slice(0, 600)}`,
    );
  }
  let result: LighthouseResult;
  try {
    result = JSON.parse(run.stdout) as LighthouseResult;
  } catch {
    result = notMeasured("Lighthouse returned something that was not JSON.");
  }
  // Lighthouse can exit normally and still report that the page never loaded or painted.
  const failure = runFailure(result);
  if (failure) notMeasured(`the page could not be measured (${failure}).`);
  results.push(result);
}

const mixed = mixedDestinations(target.href, results);
if (mixed) {
  notMeasured(
    `the runs ended on different pages (${mixed.join(", ")}), so they cannot be combined. The address may lead to a login or consent page some of the time.`,
  );
}

const summary = summarise(target.href, values.desktop ? "desktop" : "mobile", results);
const json = `${JSON.stringify(summary, null, 2)}\n`;
if (values.out) writeFileSync(values.out, json);
process.stdout.write(json);
