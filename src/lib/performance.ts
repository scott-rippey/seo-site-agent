export interface LighthouseResult {
  lighthouseVersion?: string;
  runtimeError?: { message?: string };
  audits?: Record<string, { numericValue?: number } | undefined>;
}

type Rating = "good" | "needs improvement" | "poor" | "not measured";

export interface PerformanceSummary {
  url: string;
  device: "mobile" | "desktop";
  runs: number;
  lighthouseVersion: string;
  kind: "lab";
  note: string;
  metrics: {
    largestContentfulPaintSeconds: { median: number | null; rating: Rating };
    cumulativeLayoutShift: { median: number | null; rating: Rating };
    totalBlockingTimeMs: { median: number | null };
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

export function summarise(
  url: string,
  device: "mobile" | "desktop",
  results: LighthouseResult[],
): PerformanceSummary {
  const values = (audit: string) =>
    results
      .map((result) => result.audits?.[audit]?.numericValue)
      .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const lcpMs = median(values("largest-contentful-paint"));
  const lcp = lcpMs === null ? null : Math.round(lcpMs / 10) / 100;
  const clsRaw = median(values("cumulative-layout-shift"));
  const cls = clsRaw === null ? null : Math.round(clsRaw * 1000) / 1000;
  const tbt = median(values("total-blocking-time"));
  return {
    url,
    device,
    runs: results.length,
    lighthouseVersion: results[0]?.lighthouseVersion ?? "unknown",
    kind: "lab",
    note: "A lab test run from this machine on a simulated connection. It is not what real visitors experienced. Interaction to Next Paint cannot be measured in a lab; total blocking time is the nearest lab measure. Google uses real-visitor data, which needs Search Console or the Chrome UX Report.",
    metrics: {
      largestContentfulPaintSeconds: { median: lcp, rating: rate(lcp, 2.5, 4) },
      cumulativeLayoutShift: { median: cls, rating: rate(cls, 0.1, 0.25) },
      totalBlockingTimeMs: { median: tbt === null ? null : Math.round(tbt) },
    },
  };
}
