export interface SearchRow {
  key: string;
  clicks: number;
  impressions: number;
  /** Average position, or null when the export has no position column. */
  position: number | null;
}

export interface SearchTable {
  /** The first column's heading, such as "Top queries" or "Top pages". */
  dimension: string;
  rows: SearchRow[];
}

/** Splits CSV text into rows of cells. Handles quoted cells, doubled quotes and line breaks in quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  // Exports start with a byte-order mark.
  const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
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

const number = (value: string | undefined) => {
  const parsed = Number((value ?? "").replace(/[%,\s]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * Reads a performance export. Columns are found by their headings, not their order, so a
 * file with extra or reordered columns still reads. Returns null when the file has no
 * clicks or impressions column, which means it is not a performance table.
 */
export function readSearchTable(csv: string): SearchTable | null {
  const [header, ...lines] = parseCsv(csv);
  if (!header) return null;
  const find = (name: string) =>
    header.findIndex((heading) => heading.trim().toLowerCase() === name);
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
      position: position === -1 ? null : number(line[position]),
    })),
  };
}

export interface HostTotals {
  host: string;
  rows: number;
  clicks: number;
  impressions: number;
}

/**
 * Totals per host, for a table whose rows are page addresses. A Domain property covers every
 * subdomain, so one export can hold several sites and a single total would describe none of
 * them. Empty unless the rows are addresses on more than one host.
 */
export function totalsByHost(table: SearchTable): HostTotals[] {
  const hosts = new Map<string, HostTotals>();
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

export interface SearchChange {
  key: string;
  clicksBefore: number;
  clicksAfter: number;
  impressionsBefore: number;
  impressionsAfter: number;
  positionBefore: number | null;
  positionAfter: number | null;
}

/** Rows present in either table, with both periods side by side, largest click change first. */
export function compareSearchTables(before: SearchTable, after: SearchTable): SearchChange[] {
  const earlier = new Map(before.rows.map((row) => [row.key, row]));
  const later = new Map(after.rows.map((row) => [row.key, row]));
  return [...new Set([...earlier.keys(), ...later.keys()])]
    .map((key) => {
      const a = earlier.get(key);
      const b = later.get(key);
      return {
        key,
        clicksBefore: a?.clicks ?? 0,
        clicksAfter: b?.clicks ?? 0,
        impressionsBefore: a?.impressions ?? 0,
        impressionsAfter: b?.impressions ?? 0,
        positionBefore: a?.position ?? null,
        positionAfter: b?.position ?? null,
      };
    })
    .sort(
      (x, y) =>
        Math.abs(y.clicksAfter - y.clicksBefore) - Math.abs(x.clicksAfter - x.clicksBefore) ||
        x.key.localeCompare(y.key),
    );
}
