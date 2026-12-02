// Generated from src/ by build.mjs. Edit the source, not this file.

// src/search-data.ts
import { readFileSync } from "node:fs";

// src/lib/search-data.ts
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const body = text.charCodeAt(0) === 65279 ? text.slice(1) : text;
  for (let i = 0; i < body.length; i++) {
    const char = body[i];
    if (quoted) {
      if (char === '"' && body[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && body[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some((value) => value !== "")) rows.push(row);
  return rows;
}
var number = (value) => {
  const parsed = Number((value ?? "").replace(/[%,\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};
function readSearchTable(csv) {
  const [header, ...lines] = parseCsv(csv);
  if (!header) return null;
  const find = (name) => header.findIndex((heading) => heading.trim().toLowerCase() === name);
  const clicks = find("clicks");
  const impressions = find("impressions");
  const position = find("position");
  if (clicks === -1 || impressions === -1) return null;
  return {
    dimension: (header[0] ?? "").trim(),
    rows: lines.map((line) => ({
      key: (line[0] ?? "").trim(),
      clicks: number(line[clicks]),
      impressions: number(line[impressions]),
      position: position === -1 ? null : number(line[position])
    }))
  };
}
function totalsByHost(table) {
  const hosts = /* @__PURE__ */ new Map();
  for (const row of table.rows) {
    if (!URL.canParse(row.key)) return [];
    const host = new URL(row.key).host;
    const sum = hosts.get(host) ?? { host, rows: 0, clicks: 0, impressions: 0 };
    sum.rows++;
    sum.clicks += row.clicks;
    sum.impressions += row.impressions;
    hosts.set(host, sum);
  }
  return hosts.size > 1 ? [...hosts.values()].sort((a, b) => b.impressions - a.impressions) : [];
}
function compareSearchTables(before, after) {
  const earlier = new Map(before.rows.map((row) => [row.key, row]));
  const later = new Map(after.rows.map((row) => [row.key, row]));
  return [.../* @__PURE__ */ new Set([...earlier.keys(), ...later.keys()])].map((key) => {
    const a = earlier.get(key);
    const b = later.get(key);
    return {
      key,
      clicksBefore: a?.clicks ?? 0,
      clicksAfter: b?.clicks ?? 0,
      impressionsBefore: a?.impressions ?? 0,
      impressionsAfter: b?.impressions ?? 0,
      positionBefore: a?.position ?? null,
      positionAfter: b?.position ?? null
    };
  }).sort(
    (x, y) => Math.abs(y.clicksAfter - y.clicksBefore) - Math.abs(x.clicksAfter - x.clicksBefore) || x.key.localeCompare(y.key)
  );
}

// src/search-data.ts
var USAGE = `Usage:
  search-data.mjs <export.csv>                    read one performance export
  search-data.mjs <earlier.csv> <later.csv>       compare two exports of the same kind`;
var paths = process.argv.slice(2);
if (paths.length < 1 || paths.length > 2) {
  console.error(USAGE);
  process.exit(2);
}
var tables = paths.map((path) => {
  const table = readSearchTable(readFileSync(path, "utf8"));
  if (!table) {
    console.error(
      `${path}: no Clicks and Impressions columns found. This is not a performance export.`
    );
    process.exit(1);
  }
  return table;
});
var [first, second] = tables;
if (first && second) {
  if (first.dimension !== second.dimension) {
    console.error(
      `These exports are different kinds: "${first.dimension}" and "${second.dimension}".`
    );
    process.exit(1);
  }
  const changes = compareSearchTables(first, second);
  process.stdout.write(`${JSON.stringify({ dimension: first.dimension, changes }, null, 2)}
`);
} else if (first) {
  const totals = first.rows.reduce(
    (sum, row) => ({
      clicks: sum.clicks + row.clicks,
      impressions: sum.impressions + row.impressions
    }),
    { clicks: 0, impressions: 0 }
  );
  const hosts = totalsByHost(first);
  const output = hosts.length ? { ...first, totals, hosts } : { ...first, totals };
  process.stdout.write(`${JSON.stringify(output, null, 2)}
`);
}
