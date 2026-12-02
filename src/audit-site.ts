import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { runChecks } from "./lib/checks.ts";
import { collect, directorySource, liveSource } from "./lib/collect.ts";
import { LIVE_ONLY_RULES } from "./lib/diff.ts";
import { extractPage, parseSitemap } from "./lib/html.ts";
import type { AuditOutput } from "./lib/types.ts";

const USAGE = `Usage:
  audit-site.mjs --url https://example.com [--max-pages 200] [--out findings.json]
  audit-site.mjs --dir path/to/built/html [--origin https://example.com] [--max-pages 200] [--out findings.json]
  --origin       with --dir: the address the site is (or will be) served at. Worked out from
                 the sitemap or the home page's canonical tag when left out
  --competitor   someone else's site: obey robots.txt, slower, 50 pages at most`;

const fail = (message: string): never => {
  console.error(message);
  process.exit(2);
};

const { values } = parseArgs({
  options: {
    url: { type: "string" },
    dir: { type: "string" },
    origin: { type: "string" },
    out: { type: "string" },
    "max-pages": { type: "string" },
    competitor: { type: "boolean", default: false },
  },
});

if (!values.url === !values.dir) fail(USAGE);

// A value that is not a whole positive number must stop here: NaN would remove the cap.
const requested = values["max-pages"] === undefined ? 200 : Number(values["max-pages"]);
if (!Number.isInteger(requested) || requested < 1) {
  fail(`--max-pages must be a whole number of 1 or more.\n\n${USAGE}`);
}
const maxPages = values.competitor ? Math.min(requested, 50) : requested;

const originOf = (address: string | null | undefined): string | null => {
  try {
    const url = new URL(address ?? "");
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
};

/** The address a built site says it lives at: its sitemap first, then the home page. */
function inferOrigin(dir: string): string | null {
  const read = (name: string) => {
    const file = join(dir, name);
    return existsSync(file) ? readFileSync(file, "utf8") : "";
  };
  const declared = /^\s*sitemap:\s*(\S+)/im.exec(read("robots.txt"))?.[1];
  const firstEntry = parseSitemap(read("sitemap.xml")).entries[0]?.loc;
  const home = read("index.html");
  const facts = home ? extractPage("http://site.local/", home) : null;
  const canonical = /^https?:\/\//i.test(facts?.canonicalRaw ?? "") ? facts?.canonicalRaw : null;
  return (
    originOf(declared) ?? originOf(firstEntry) ?? originOf(canonical) ?? originOf(facts?.ogUrl)
  );
}

let source;
if (values.url) {
  const origin =
    originOf(values.url) ?? fail(`--url must be a full http or https address.\n\n${USAGE}`);
  source = liveSource(origin, values.competitor ? 1000 : 150);
} else {
  const dir = values.dir ?? "";
  if (!existsSync(dir)) fail(`No folder at ${dir}.`);
  const given = values.origin === undefined ? null : originOf(values.origin);
  if (values.origin !== undefined && !given) fail(`--origin must be a full http or https address.`);
  source = directorySource(dir, given ?? inferOrigin(dir) ?? "http://site.local");
}

const input = await collect(source, { maxPages, respectRobots: values.competitor });
if (input.refused) {
  console.error(`Not crawled: ${input.refused}`);
  process.exit(1);
}

// An audit of nothing must not read as a clean result.
if (input.pages.size === 0) {
  console.error(
    input.mode === "directory"
      ? `No pages found in ${values.dir}. Expected an index.html there.`
      : `No pages could be read at ${input.origin}.`,
  );
  process.exit(1);
}

const notRun: string[] = [];
if (input.mode === "directory") {
  notRun.push(
    "Redirects, status codes, http to https, www handling, and the missing-page check: these need a live site.",
  );
}
if (input.truncated)
  notRun.push(`Stopped at ${maxPages} addresses; the rest of the site was not checked.`);
notRun.push(
  "Speed, and anything that needs JavaScript to run: not part of this script. For speed on a live site, run performance.mjs.",
);

const output: AuditOutput = {
  schema: 2,
  tool: "seo-site-agent audit-site",
  origin: input.origin,
  mode: input.mode,
  pagesChecked: [...input.pages.keys()].sort(),
  // Only addresses that answered with a page or file. One that timed out or errored was not
  // looked at, so a finding about it cannot be called fixed.
  checked: [
    ...new Set([
      ...[...input.targets].filter(([, result]) => result.status === 200).map(([url]) => url),
      ...input.pages.keys(),
      ...input.sitemap.files,
    ]),
  ].sort(),
  read: [
    ...new Set([
      ...[...input.pages].filter(([, page]) => page.facts !== null).map(([url]) => url),
      ...input.sitemap.files,
    ]),
  ].sort(),
  referenced: [
    ...new Set([
      ...input.sitemap.entries.map((entry) => entry.loc),
      ...[...input.pages.values()].flatMap(({ facts }) =>
        facts ? [...facts.links, ...(facts.canonical ? [facts.canonical] : [])] : [],
      ),
    ]),
  ].sort(),
  rulesNotRun: input.mode === "directory" ? LIVE_ONLY_RULES : [],
  truncated: input.truncated,
  notRun,
  findings: runChecks(input),
};

const json = `${JSON.stringify(output, null, 2)}\n`;
if (values.out) {
  writeFileSync(values.out, json);
  const count = (severity: string) => output.findings.filter((f) => f.severity === severity).length;
  console.log(
    `${output.pagesChecked.length} pages checked at ${output.origin}. Findings: ${count("high")} high, ${count("medium")} medium, ${count("low")} low, ${count("info")} info. Written to ${values.out}`,
  );
} else {
  process.stdout.write(json);
}
