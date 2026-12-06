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
  /** Each run's value, in the order the runs were made. */
  values: number[];
  worst: number | null;
}

interface RatedMetric extends Metric {
  rating: Rating;
  /** The ratings of the best and worst runs. They differ when the runs cross a threshold. */
  bestRating: Rating;
  worstRating: Rating;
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
    largestContentfulPaintSeconds: RatedMetric;
    cumulativeLayoutShift: RatedMetric;
    totalBlockingTimeMs: Metric;
  };
  /**
   * One line for each metric whose runs fell on different sides of a threshold. The median
   * hides a problem that shows on only some loads, so these must reach the report.
   */
  unstable: string[];
  /**
   * One line for each measurement to repeat before it is used: a run far from the others on a
   * metric that has no threshold. On such a metric the usual cause is the computer, not the page.
   */
  rerun: string[];
}

// Default I picked: a run counts as far from the others when total blocking time is at least
// three times the best run and at least a second more. Smaller gaps are ordinary variation.
const TBT_OUTLIER_RATIO = 3;
const TBT_OUTLIER_GAP_MS = 1000;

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
  const worstOf = (numbers: number[]) => (numbers.length ? Math.max(...numbers) : null);
  // Rounded once per run, so the median, the worst and the listed values all agree.
  const lcpValues = values("largest-contentful-paint").map((ms) => Math.round(ms / 10) / 100);
  const clsValues = values("cumulative-layout-shift").map((v) => Math.round(v * 1000) / 1000);
  const tbtValues = values("total-blocking-time").map((ms) => Math.round(ms));
  const rated = (numbers: number[], good: number, poor: number): RatedMetric => {
    const mid = median(numbers);
    return {
      median: mid === null ? null : Math.round(mid * 1000) / 1000,
      runsUsed: numbers.length,
      values: numbers,
      worst: worstOf(numbers),
      rating: rate(mid, good, poor),
      bestRating: rate(numbers.length ? Math.min(...numbers) : null, good, poor),
      worstRating: rate(worstOf(numbers), good, poor),
    };
  };
  const lcp = rated(lcpValues, 2.5, 4);
  const cls = rated(clsValues, 0.1, 0.25);
  const tbt = median(tbtValues);
  const unstable = (
    [
      ["Largest contentful paint", lcp, " s"],
      ["Cumulative layout shift", cls, ""],
    ] as const
  )
    // Best against worst, not median against worst: two bad runs and one good one have a bad
    // median and a bad worst, and the good run is still the sign of a timing-dependent cause.
    .filter(([, metric]) => metric.bestRating !== metric.worstRating)
    .map(
      ([name, metric, unit]) =>
        `${name} was ${metric.values.join(", ")}${unit} across the runs: the best run rates "${metric.bestRating}", the worst rates "${metric.worstRating}", and the median rates "${metric.rating}". The page behaves differently from one load to the next. Report the worst value as well as the median, and look for a cause that depends on timing.`,
    );
  const tbtBest = tbtValues.length ? Math.min(...tbtValues) : null;
  const tbtWorst = worstOf(tbtValues);
  const rerun =
    tbtBest !== null &&
    tbtWorst !== null &&
    tbtWorst - tbtBest >= TBT_OUTLIER_GAP_MS &&
    tbtWorst >= tbtBest * TBT_OUTLIER_RATIO
      ? [
          `Total blocking time was ${tbtValues.join(", ")} ms across the runs. One run is far from the others. This measure depends on how busy this computer was, so run the test on this page again with nothing else running, into a second file, and keep this result. Then compare the values of the two results, not whether the second has this line. If any run of the second is nearer this slow run than the fast ones, the page is slow to respond: report the worst value and say so. If none is, report this slow run as unconfirmed, not as nothing.`,
        ]
      : [];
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
      largestContentfulPaintSeconds: lcp,
      cumulativeLayoutShift: cls,
      totalBlockingTimeMs: {
        median: tbt === null ? null : Math.round(tbt),
        runsUsed: tbtValues.length,
        values: tbtValues,
        worst: tbtWorst,
      },
    },
    unstable,
    rerun,
  };
}
