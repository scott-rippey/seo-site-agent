import type { AuditOutput, Finding } from "./types.ts";

export interface AuditDiff {
  fixed: Finding[];
  new: Finding[];
  stillOpen: Finding[];
  /** Gone from the later audit, but the later audit did not look, so "fixed" cannot be claimed. */
  notRechecked: Finding[];
}

// Rules whose answer depends on the whole crawl. If the later crawl stopped early, their
// absence proves nothing.
const WHOLE_SITE = new Set([
  "orphan-page",
  "title-duplicate",
  "description-duplicate",
  "page-not-in-sitemap",
]);

/** Rules that need a live server. A folder of built HTML cannot show redirects or status codes. */
export const LIVE_ONLY_RULES = [
  "canonical-redirects",
  "sitemap-url-redirects",
  "link-redirects",
  "redirect-chain",
  "redirect-temporary",
  "soft-404",
  "http-not-redirected",
  "host-not-consolidated",
  "robots-unreachable",
];

export function diffAudits(before: AuditOutput, after: AuditOutput): AuditDiff {
  const afterKeys = new Set(after.findings.map((f) => f.key));
  const beforeKeys = new Set(before.findings.map((f) => f.key));
  const checked = new Set(after.checked);
  const skipped = new Set(after.rulesNotRun);
  // A finding that has gone counts as fixed only when the later audit ran its rule and
  // fetched every address the finding was judged from.
  const rechecked = (finding: Finding) =>
    !skipped.has(finding.rule) &&
    finding.inputs.every((url) => checked.has(url)) &&
    !(after.truncated && (WHOLE_SITE.has(finding.rule) || finding.inputs.length === 0));
  const gone = before.findings.filter((f) => !afterKeys.has(f.key));
  return {
    fixed: gone.filter(rechecked),
    notRechecked: gone.filter((f) => !rechecked(f)),
    new: after.findings.filter((f) => !beforeKeys.has(f.key)),
    stillOpen: after.findings.filter((f) => beforeKeys.has(f.key)),
  };
}

/** Throws with a plain message when a file is not a findings file this version can compare. */
export function assertComparable(audit: unknown, label: string): asserts audit is AuditOutput {
  const value = audit as Partial<AuditOutput> | null;
  if (
    !value ||
    value.schema !== 2 ||
    !Array.isArray(value.findings) ||
    !Array.isArray(value.checked)
  ) {
    throw new Error(
      `${label} was not written by this version of the audit script. Run the audit again to produce a new findings file, then compare.`,
    );
  }
}
