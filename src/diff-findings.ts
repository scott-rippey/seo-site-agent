import { readFileSync } from "node:fs";
import { assertComparable, diffAudits } from "./lib/diff.ts";
import type { AuditOutput, Severity } from "./lib/types.ts";

const USAGE = `Usage: diff-findings.mjs <earlier findings.json> <later findings.json> [--fail-on-new high|medium|low]
  --fail-on-new   exit with an error when the later audit has new findings at or above that severity`;

const args = process.argv.slice(2);
const flag = args.indexOf("--fail-on-new");
const threshold = flag === -1 ? null : (args[flag + 1] as Severity | undefined);
const [beforePath, afterPath] =
  flag === -1 ? args : args.filter((_, i) => i !== flag && i !== flag + 1);
const order: Severity[] = ["high", "medium", "low", "info"];
if (!beforePath || !afterPath || (flag !== -1 && (!threshold || !order.includes(threshold)))) {
  console.error(USAGE);
  process.exit(2);
}

const read = (path: string): AuditOutput => {
  try {
    const audit: unknown = JSON.parse(readFileSync(path, "utf8"));
    assertComparable(audit, path);
    return audit;
  } catch (error) {
    console.error((error as Error).message);
    process.exit(2);
  }
};
const diff = diffAudits(read(beforePath), read(afterPath));

if (threshold) {
  const serious = diff.new.filter((f) => order.indexOf(f.severity) <= order.indexOf(threshold));
  console.log(
    `${diff.fixed.length} fixed, ${diff.new.length} new, ${diff.stillOpen.length} still open.`,
  );
  for (const finding of serious) console.log(`NEW ${finding.severity}: ${finding.title}`);
  if (serious.length) process.exit(1);
} else {
  process.stdout.write(`${JSON.stringify(diff, null, 2)}\n`);
}
