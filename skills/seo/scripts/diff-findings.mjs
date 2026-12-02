// Generated from src/ by build.mjs. Edit the source, not this file.

// src/diff-findings.ts
import { readFileSync } from "node:fs";

// src/lib/diff.ts
function diffAudits(before, after) {
  const afterKeys = new Set(after.findings.map((f) => f.key));
  const beforeKeys = new Set(before.findings.map((f) => f.key));
  const checked = new Set(after.pagesChecked);
  const gone = before.findings.filter((f) => !afterKeys.has(f.key));
  const rechecked = (finding) => {
    const url = finding.evidence.url;
    return typeof url !== "string" || !before.pagesChecked.includes(url) || checked.has(url);
  };
  return {
    fixed: gone.filter(rechecked),
    notRechecked: gone.filter((f) => !rechecked(f)),
    new: after.findings.filter((f) => !beforeKeys.has(f.key)),
    stillOpen: after.findings.filter((f) => beforeKeys.has(f.key))
  };
}

// src/diff-findings.ts
var [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
  console.error("Usage: diff-findings.mjs <earlier findings.json> <later findings.json>");
  process.exit(2);
}
var read = (path) => JSON.parse(readFileSync(path, "utf8"));
process.stdout.write(`${JSON.stringify(diffAudits(read(beforePath), read(afterPath)), null, 2)}
`);
