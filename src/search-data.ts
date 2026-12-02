import { readFileSync } from "node:fs";
import { compareSearchTables, readSearchTable } from "./lib/search-data.ts";

const USAGE = `Usage:
  search-data.mjs <export.csv>                    read one performance export
  search-data.mjs <earlier.csv> <later.csv>       compare two exports of the same kind`;

const paths = process.argv.slice(2);
if (paths.length < 1 || paths.length > 2) {
  console.error(USAGE);
  process.exit(2);
}
const tables = paths.map((path) => {
  const table = readSearchTable(readFileSync(path, "utf8"));
  if (!table) {
    console.error(
      `${path}: no Clicks and Impressions columns found. This is not a performance export.`,
    );
    process.exit(1);
  }
  return table;
});

const [first, second] = tables;
if (first && second) {
  if (first.dimension !== second.dimension) {
    console.error(
      `These exports are different kinds: "${first.dimension}" and "${second.dimension}".`,
    );
    process.exit(1);
  }
  const changes = compareSearchTables(first, second);
  process.stdout.write(`${JSON.stringify({ dimension: first.dimension, changes }, null, 2)}\n`);
} else if (first) {
  const totals = first.rows.reduce(
    (sum, row) => ({
      clicks: sum.clicks + row.clicks,
      impressions: sum.impressions + row.impressions,
    }),
    { clicks: 0, impressions: 0 },
  );
  process.stdout.write(`${JSON.stringify({ ...first, totals }, null, 2)}\n`);
}
