import { readFileSync } from "node:fs";
import { diffAudits } from "./lib/diff.ts";
import type { AuditOutput } from "./lib/types.ts";

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
  console.error("Usage: diff-findings.mjs <earlier findings.json> <later findings.json>");
  process.exit(2);
}
const read = (path: string) => JSON.parse(readFileSync(path, "utf8")) as AuditOutput;
process.stdout.write(`${JSON.stringify(diffAudits(read(beforePath), read(afterPath)), null, 2)}\n`);
