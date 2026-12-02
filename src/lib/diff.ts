import type { AuditOutput, Finding } from "./types.ts";

export interface AuditDiff {
  fixed: Finding[];
  new: Finding[];
  stillOpen: Finding[];
  /** In the earlier audit, but its page was not checked this time, so "fixed" cannot be claimed. */
  notRechecked: Finding[];
}

export function diffAudits(before: AuditOutput, after: AuditOutput): AuditDiff {
  const afterKeys = new Set(after.findings.map((f) => f.key));
  const beforeKeys = new Set(before.findings.map((f) => f.key));
  const checked = new Set(after.pagesChecked);
  const gone = before.findings.filter((f) => !afterKeys.has(f.key));
  const rechecked = (finding: Finding) => {
    const url = finding.evidence.url;
    return typeof url !== "string" || !before.pagesChecked.includes(url) || checked.has(url);
  };
  return {
    fixed: gone.filter(rechecked),
    notRechecked: gone.filter((f) => !rechecked(f)),
    new: after.findings.filter((f) => !beforeKeys.has(f.key)),
    stillOpen: after.findings.filter((f) => beforeKeys.has(f.key)),
  };
}
