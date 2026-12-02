// Generated from src/ by build.mjs. Edit the source, not this file.

// src/performance.ts
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

// src/lib/performance.ts
var median = (numbers) => {
  if (!numbers.length) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] ?? null : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
};
var rate = (value, good, poor) => value === null ? "not measured" : value <= good ? "good" : value <= poor ? "needs improvement" : "poor";
function runFailure(result) {
  if (result.runtimeError?.message || result.runtimeError?.code) {
    return result.runtimeError.message ?? result.runtimeError.code ?? "runtime error";
  }
  return result.audits ? null : "no audits in the result";
}
var samePage = (a, b) => {
  try {
    const [x, y] = [new URL(a), new URL(b)];
    const path = (url) => url.pathname.replace(/\/$/, "");
    return x.host === y.host && path(x) === path(y) && x.search === y.search;
  } catch {
    return false;
  }
};
var landedOn = (result, fallback) => result.finalDisplayedUrl ?? result.finalUrl ?? fallback;
function mixedDestinations(url, results2) {
  const pages = results2.map((result) => landedOn(result, url));
  const first = pages[0] ?? url;
  return pages.every((page) => samePage(page, first)) ? null : [...new Set(pages)];
}
function summarise(url, device, results2) {
  const values2 = (audit) => results2.map((result) => result.audits?.[audit]?.numericValue).filter((value) => typeof value === "number" && Number.isFinite(value));
  const lcpValues = values2("largest-contentful-paint");
  const clsValues = values2("cumulative-layout-shift");
  const tbtValues = values2("total-blocking-time");
  const lcpMs = median(lcpValues);
  const lcp = lcpMs === null ? null : Math.round(lcpMs / 10) / 100;
  const clsRaw = median(clsValues);
  const cls = clsRaw === null ? null : Math.round(clsRaw * 1e3) / 1e3;
  const tbt = median(tbtValues);
  const measuredUrl = results2[0] ? landedOn(results2[0], url) : url;
  const redirected = !samePage(url, measuredUrl);
  return {
    url,
    measuredUrl,
    redirected,
    device,
    runs: results2.length,
    lighthouseVersion: results2[0]?.lighthouseVersion ?? "unknown",
    kind: "lab",
    note: (redirected ? `The address redirected, so these numbers describe ${measuredUrl}, not the address asked for. Check that this is the page you meant (not a login, consent or error page) before using them. ` : "") + "A lab test run from this machine on a simulated connection. It is not what real visitors experienced. Interaction to Next Paint cannot be measured in a lab; total blocking time is the nearest lab measure. Google uses real-visitor data, which needs Search Console or the Chrome UX Report.",
    metrics: {
      largestContentfulPaintSeconds: {
        median: lcp,
        runsUsed: lcpValues.length,
        rating: rate(lcp, 2.5, 4)
      },
      cumulativeLayoutShift: {
        median: cls,
        runsUsed: clsValues.length,
        rating: rate(cls, 0.1, 0.25)
      },
      totalBlockingTimeMs: {
        median: tbt === null ? null : Math.round(tbt),
        runsUsed: tbtValues.length
      }
    }
  };
}

// src/performance.ts
var USAGE = `Usage: performance.mjs --url https://example.com/page [--runs 3] [--desktop] [--out file.json]
Runs Lighthouse (downloaded with npx on first use) in headless Chrome and reports the median
of the runs. This is a lab test from this machine, not data from real visitors.`;
var LIGHTHOUSE = "lighthouse@13";
var { values } = parseArgs({
  options: {
    url: { type: "string" },
    runs: { type: "string" },
    desktop: { type: "boolean", default: false },
    out: { type: "string" }
  }
});
var parse = (address) => {
  try {
    return new URL(address ?? "");
  } catch {
    return null;
  }
};
var target = parse(values.url);
var runs = values.runs === void 0 ? 3 : Number(values.runs);
if (!target || !/^https?:$/.test(target.protocol) || !Number.isInteger(runs) || runs < 1 || runs > 5) {
  console.error(USAGE);
  process.exit(2);
}
var windows = process.platform === "win32";
if (windows && /[&|<>^%"!\s]/.test(target.href)) {
  console.error(
    "Performance not measured: on Windows this address contains characters the command shell would misread. Test a simpler address for the same page."
  );
  process.exit(1);
}
var notMeasured = (reason) => {
  console.error(`Performance not measured: ${reason}`);
  process.exit(1);
};
var results = [];
for (let i = 0; i < runs; i++) {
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
      ...values.desktop ? ["--preset=desktop"] : []
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 18e4, shell: windows }
  );
  if (run.error || run.status !== 0) {
    const reason = `${run.error?.message ?? ""}
${run.stderr ?? ""}`;
    notMeasured(
      /chrome/i.test(reason) && /not found|no chrome|unable to find|ENOENT/i.test(reason) ? "Lighthouse needs Google Chrome installed on this machine." : `Lighthouse did not finish.
${reason.trim().slice(0, 600)}`
    );
  }
  let result;
  try {
    result = JSON.parse(run.stdout);
  } catch {
    result = notMeasured("Lighthouse returned something that was not JSON.");
  }
  const failure = runFailure(result);
  if (failure) notMeasured(`the page could not be measured (${failure}).`);
  results.push(result);
}
var mixed = mixedDestinations(target.href, results);
if (mixed) {
  notMeasured(
    `the runs ended on different pages (${mixed.join(", ")}), so they cannot be combined. The address may lead to a login or consent page some of the time.`
  );
}
var summary = summarise(target.href, values.desktop ? "desktop" : "mobile", results);
var json = `${JSON.stringify(summary, null, 2)}
`;
if (values.out) writeFileSync(values.out, json);
process.stdout.write(json);
