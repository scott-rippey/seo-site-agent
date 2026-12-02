export interface LighthouseResult {
  lighthouseVersion?: string;
  requestedUrl?: string;
  finalDisplayedUrl?: string;
  finalUrl?: string;
  runtimeError?: { code?: string; message?: string };
  audits?: Record<string, { numericValue?: number } | undefined>;
}

type Rating = "good" | "needs improvement" | "poor" | "not measured";

interface Metric {
  median: number | null;
  /** How many of the runs produced this metric. The median is taken over these only. */
  runsUsed: number;
}

export interface PerformanceSummary {
  url: string;
  /** The page Lighthouse ended up on. Differs from `url` when the address redirected. */
  measuredUrl: string;
  redirected: boolean;
  device: "mobile" | "desktop";
  runs: number;
  lighthouseVersion: string;
  kind: "lab";
  note: string;
  metrics: {
    largestContentfulPaintSeconds: Metric & { rating: Rating };
    cumulativeLayoutShift: Metric & { rating: Rating };
    totalBlockingTimeMs: Metric;
  };
}

const median = (numbers: number[]): number | null => {
  if (!numbers.length) return null;
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? (sorted[mid] ?? null)
    : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
};

// Thresholds from https://web.dev/articles/vitals (see references/facts.md).
const rate = (value: number | null, good: number, poor: number): Rating =>
  value === null
    ? "not measured"
    : value <= good
      ? "good"
      : value <= poor
        ? "needs improvement"
        : "poor";

/** The reason a run cannot be used, or null when it is a real measurement. */
export function runFailure(result: LighthouseResult): string | null {
  if (result.runtimeError?.message || result.runtimeError?.code) {
    return result.runtimeError.message ?? result.runtimeError.code ?? "runtime error";
  }
  return result.audits ? null : "no audits in the result";
}

// Exact comparison: scheme, host, path and query. /page and /page/ can be different pages,
// and so can http and https, so nothing is treated as equivalent beyond what URL parsing
// itself normalises (an empty path becomes "/").
const samePage = (a: string, b: string) => {
  try {
    const [x, y] = [new URL(a), new URL(b)];
    return x.origin === y.origin && x.pathname === y.pathname && x.search === y.search;
  } catch {
    return false;
  }
};

const landedOn = (result: LighthouseResult, fallback: string) =>
  result.finalDisplayedUrl ?? result.finalUrl ?? fallback;

/**
 * The pages the runs ended on, when they did not all end on the same one. Runs that measured
 * different pages cannot be combined into one median.
 */
export function mixedDestinations(url: string, results: LighthouseResult[]): string[] | null {
  const pages = results.map((result) => landedOn(result, url));
  const first = pages[0] ?? url;
  return pages.every((page) => samePage(page, first)) ? null : [...new Set(pages)];
}

/** Expects only runs for which runFailure() returned null and mixedDestinations() is null. */
export function summarise(
  url: string,
  device: "mobile" | "desktop",
  results: LighthouseResult[],
): PerformanceSummary {
  const values = (audit: string) =>
    results
      .map((result) => result.audits?.[audit]?.numericValue)
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const lcpValues = values("largest-contentful-paint");
  const clsValues = values("cumulative-layout-shift");
  const tbtValues = values("total-blocking-time");
  const lcpMs = median(lcpValues);
  const lcp = lcpMs === null ? null : Math.round(lcpMs / 10) / 100;
  const clsRaw = median(clsValues);
  const cls = clsRaw === null ? null : Math.round(clsRaw * 1000) / 1000;
  const tbt = median(tbtValues);
  const measuredUrl = results[0] ? landedOn(results[0], url) : url;
  const redirected = !samePage(url, measuredUrl);
  return {
    url,
    measuredUrl,
    redirected,
    device,
    runs: results.length,
    lighthouseVersion: results[0]?.lighthouseVersion ?? "unknown",
    kind: "lab",
    note:
      (redirected
        ? `The address redirected, so these numbers describe ${measuredUrl}, not the address asked for. Check that this is the page you meant (not a login, consent or error page) before using them. `
        : "") +
      "A lab test run from this machine on a simulated connection. It is not what real visitors experienced. Interaction to Next Paint cannot be measured in a lab; total blocking time is the nearest lab measure. Google uses real-visitor data, which needs Search Console or the Chrome UX Report.",
    metrics: {
      largestContentfulPaintSeconds: {
        median: lcp,
        runsUsed: lcpValues.length,
        rating: rate(lcp, 2.5, 4),
      },
      cumulativeLayoutShift: {
        median: cls,
        runsUsed: clsValues.length,
        rating: rate(cls, 0.1, 0.25),
      },
      totalBlockingTimeMs: {
        median: tbt === null ? null : Math.round(tbt),
        runsUsed: tbtValues.length,
      },
    },
  };
}
