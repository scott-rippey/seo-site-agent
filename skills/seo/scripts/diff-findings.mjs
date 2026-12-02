// Generated from src/ by build.mjs. Edit the source, not this file.

// src/diff-findings.ts
import { readFileSync } from "node:fs";

// src/lib/diff.ts
var WHOLE_SITE = /* @__PURE__ */ new Set([
  "orphan-page",
  "title-duplicate",
  "description-duplicate",
  "page-not-in-sitemap"
]);
var REFERENCE_RULES = /* @__PURE__ */ new Set([
  "link-redirects",
  "link-broken",
  "sitemap-url-redirects",
  "sitemap-url-broken"
]);
function diffAudits(before, after) {
  const afterKeys = new Set(after.findings.map((f) => f.key));
  const beforeKeys = new Set(before.findings.map((f) => f.key));
  const checked = new Set(after.checked);
  const skipped = new Set(after.rulesNotRun);
  const referenced = after.referenced ? new Set(after.referenced) : null;
  const sitemapRead = !after.findings.some((f) => f.rule === "sitemap-missing");
  const inputsRechecked = (finding) => {
    const [target, ...sources] = finding.inputs;
    if (referenced && finding.rule.startsWith("sitemap-url-") && target !== void 0 && sources.length === 0) {
      return checked.has(target) || sitemapRead && !referenced.has(target);
    }
    if (referenced && REFERENCE_RULES.has(finding.rule) && target !== void 0 && sources.length > 0 && !referenced.has(target)) {
      return sources.every((url) => checked.has(url));
    }
    return finding.inputs.every((url) => checked.has(url));
  };
  const rechecked = (finding) => !skipped.has(finding.rule) && inputsRechecked(finding) && !(after.truncated && (WHOLE_SITE.has(finding.rule) || finding.inputs.length === 0));
  const gone = before.findings.filter((f) => !afterKeys.has(f.key));
  return {
    fixed: gone.filter(rechecked),
    notRechecked: gone.filter((f) => !rechecked(f)),
    new: after.findings.filter((f) => !beforeKeys.has(f.key)),
    stillOpen: after.findings.filter((f) => beforeKeys.has(f.key))
  };
}
function assertComparable(audit, label) {
  const value = audit;
  if (!value || value.schema !== 2 || !Array.isArray(value.findings) || !Array.isArray(value.checked)) {
    throw new Error(
      `${label} was not written by this version of the audit script. Run the audit again to produce a new findings file, then compare.`
    );
  }
}

// src/diff-findings.ts
var USAGE = `Usage: diff-findings.mjs <earlier findings.json> <later findings.json> [--fail-on-new high|medium|low]
  --fail-on-new   exit with an error when the later audit has new findings at or above that severity`;
var args = process.argv.slice(2);
var flag = args.indexOf("--fail-on-new");
var threshold = flag === -1 ? null : args[flag + 1];
var [beforePath, afterPath] = flag === -1 ? args : args.filter((_, i) => i !== flag && i !== flag + 1);
var order = ["high", "medium", "low", "info"];
if (!beforePath || !afterPath || flag !== -1 && (!threshold || !order.includes(threshold))) {
  console.error(USAGE);
  process.exit(2);
}
var read = (path) => {
  try {
    const audit = JSON.parse(readFileSync(path, "utf8"));
    assertComparable(audit, path);
    return audit;
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
};
var diff = diffAudits(read(beforePath), read(afterPath));
if (threshold) {
  const serious = diff.new.filter((f) => order.indexOf(f.severity) <= order.indexOf(threshold));
  console.log(
    `${diff.fixed.length} fixed, ${diff.new.length} new, ${diff.stillOpen.length} still open.`
  );
  for (const finding of serious) console.log(`NEW ${finding.severity}: ${finding.title}`);
  if (serious.length) process.exit(1);
} else {
  process.stdout.write(`${JSON.stringify(diff, null, 2)}
`);
}
