import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { extractPage, parseSitemap, resolveUrl } from "./html.ts";
import { requestOnce } from "./net.ts";
import { robotsMatcher } from "./robots.ts";
import type { AuditInput, FetchResult, Hop, SitemapEntry } from "./types.ts";

export const USER_AGENT = "seo-site-agent/0.1";
const MAX_BODY = 5_000_000;
const MAX_HOPS = 10;

/** Asked before every request, including each redirect hop. Returns a reason to refuse, or null. */
export type Guard = (url: string) => string | null;

export interface Source {
  origin: string;
  mode: "live" | "directory";
  get(url: string, guard?: Guard): Promise<FetchResult>;
}

function failed(requested: string, error: string, hops: Hop[] = []): FetchResult {
  return {
    requested,
    hops,
    status: 0,
    finalUrl: requested,
    contentType: "",
    xRobotsTag: [],
    body: "",
    error,
  };
}

export function liveSource(origin: string, delayMs = 150): Source {
  let last = 0;
  const trustedHost = new URL(origin).hostname.replace(/^\[|\]$/g, "");
  return {
    origin,
    mode: "live",
    async get(requested, guard) {
      const hops: Hop[] = [];
      let url = requested;
      for (let i = 0; i <= MAX_HOPS; i++) {
        const refusal = guard?.(url);
        if (refusal) return { ...failed(requested, refusal, hops), refused: true };
        const wait = last + delayMs - Date.now();
        if (wait > 0) await new Promise((done) => setTimeout(done, wait));
        last = Date.now();
        try {
          // Private network addresses are refused inside requestOnce for every host except
          // the audited site's own, so a sitemap line or a redirect cannot point the audit
          // at the user's internal network.
          const response = await requestOnce(url, {
            userAgent: USER_AGENT,
            trustedHost,
            maxBytes: MAX_BODY,
            timeoutMs: 20_000,
            wantBody: (contentType) => /html|xml|text\/plain/i.test(contentType),
          });
          hops.push({ url, status: response.status });
          if (response.status >= 300 && response.status < 400 && response.location) {
            url = new URL(response.location, url).href;
            continue;
          }
          return {
            requested,
            hops,
            status: response.status,
            finalUrl: url,
            contentType: response.contentType,
            xRobotsTag: response.xRobotsTag,
            body: response.body,
          };
        } catch (error) {
          return failed(requested, (error as Error).message, hops);
        }
      }
      return failed(requested, `more than ${MAX_HOPS} redirects`, hops);
    },
  };
}

/**
 * A folder of built HTML (for a site that is not live). Redirects and status codes cannot be
 * observed. `origin` is the address the site will be served at, so that the absolute
 * addresses inside the pages (canonicals, sitemap entries) map onto the files.
 */
export function directorySource(dir: string, origin = "http://site.local"): Source {
  const root = realpathSync(resolve(dir));
  const read = (requested: string): FetchResult => {
    const url = new URL(requested);
    if (url.origin !== origin) return failed(requested, "external");
    const path = decodeURIComponent(url.pathname);
    const candidates = path.endsWith("/")
      ? [join(root, path, "index.html")]
      : [join(root, path), join(root, `${path}.html`), join(root, path, "index.html")];
    let file: string | null = null;
    let indexOfFolder = false;
    for (const candidate of candidates) {
      if (!existsSync(candidate) || !statSync(candidate).isFile()) continue;
      // Resolve links first: a symlink inside the folder must not lead to a file outside it.
      const real = realpathSync(candidate);
      if (!real.startsWith(root + sep)) continue;
      file = real;
      indexOfFolder = candidate === join(root, path, "index.html") && !path.endsWith("/");
      break;
    }
    if (!file) {
      return { ...failed(requested, ""), hops: [{ url: requested, status: 404 }], status: 404 };
    }
    const contentType = file.endsWith(".xml")
      ? "application/xml"
      : file.endsWith(".txt")
        ? "text/plain"
        : file.endsWith(".html")
          ? "text/html"
          : "application/octet-stream";
    const readable = contentType !== "application/octet-stream";
    return {
      requested,
      hops: [{ url: requested, status: 200 }],
      status: 200,
      // /faq and /faq/ are the same file here, so both map to one address and are not
      // reported as two pages. Which of them a real server redirects cannot be known.
      finalUrl: indexOfFolder ? `${origin}${url.pathname}/` : requested,
      contentType,
      xRobotsTag: [],
      body: readable ? readFileSync(file, "utf8").slice(0, MAX_BODY) : "",
    };
  };
  return {
    origin,
    mode: "directory",
    get(requested) {
      // Addresses come from the pages themselves, so a malformed one (a bad percent-escape,
      // a relative value) must fail that one lookup, never the whole audit.
      try {
        return Promise.resolve(read(requested));
      } catch (error) {
        // An address that cannot name a file is a missing file.
        return Promise.resolve({
          ...failed(requested, (error as Error).message),
          hops: [{ url: requested, status: 404 }],
          status: 404,
        });
      }
    },
  };
}

export interface CollectOptions {
  maxPages: number;
  /** Obey robots.txt. On for someone else's site. */
  respectRobots: boolean;
}

export async function collect(source: Source, options: CollectOptions): Promise<AuditInput> {
  const { origin } = source;
  const sameOrigin = (url: string) => {
    try {
      return new URL(url).origin === origin;
    } catch {
      return false;
    }
  };
  const targets = new Map<string, FetchResult>();
  const pages: AuditInput["pages"] = new Map();

  const robotsResult = await source.get(`${origin}/robots.txt`);
  const robotsFound = robotsResult.status === 200 && !/html/i.test(robotsResult.contentType);
  const robotsBody = robotsFound ? robotsResult.body : "";
  const robots: AuditInput["robots"] = {
    found: robotsFound,
    body: robotsBody,
    status: robotsResult.status,
    isHtml: robotsResult.status === 200 && /html/i.test(robotsResult.contentType),
    bytes: Buffer.byteLength(robotsBody),
  };
  // A missing robots.txt (4xx) means everything is allowed. One that cannot be read (a server
  // error, a rate limit, no answer) means the rules are unknown, so a polite crawl stops.
  const robotsUnknown =
    robotsResult.status === 0 || robotsResult.status === 429 || robotsResult.status >= 500;
  if (options.respectRobots && robotsUnknown) {
    return {
      origin,
      mode: source.mode,
      pages,
      targets,
      sitemap: { url: "", found: false, files: [], entries: [] },
      robots,
      probes: { missingPageStatus: null, httpToHttps: null, altHost: null },
      truncated: false,
      refused: `robots.txt could not be read (${robotsResult.error || robotsResult.status}), so the site's crawl rules are unknown.`,
    };
  }
  const permitted = robotsMatcher(robotsBody, USER_AGENT);
  const guard: Guard | undefined = options.respectRobots
    ? (url) => {
        if (!sameOrigin(url)) return null;
        const { pathname, search } = new URL(url);
        return permitted(pathname + search) ? null : "disallowed by robots.txt";
      }
    : undefined;
  // Addresses the audit declined to fetch are kept apart from `targets`: they were not
  // checked, so they must not count toward the page cap or be judged by any rule.
  const declined = new Map<string, FetchResult>();
  const get = async (url: string) => {
    const known = targets.get(url) ?? declined.get(url);
    if (known) return known;
    const result = await source.get(url, guard);
    (result.refused ? declined : targets).set(url, result);
    return result;
  };

  const declared = [...robotsBody.matchAll(/^\s*sitemap:\s*(\S+)/gim)]
    .map((match) => resolveUrl(match[1] ?? "", `${origin}/`))
    .filter((url): url is string => url !== null);
  const sitemapUrls = declared.length ? declared : [`${origin}/sitemap.xml`];
  const entries: SitemapEntry[] = [];
  let sitemapFound = false;
  const sitemapFiles: string[] = [];
  for (let i = 0; i < sitemapUrls.length && i < 10; i++) {
    const url = sitemapUrls[i] ?? "";
    const result = await source.get(url, guard);
    if (result.status !== 200 || !/<(urlset|sitemapindex)/i.test(result.body)) continue;
    sitemapFound = true;
    sitemapFiles.push(url);
    const parsed = parseSitemap(result.body);
    entries.push(...parsed.entries);
    for (const child of parsed.children) {
      const resolved = resolveUrl(child, url);
      if (resolved && !sitemapUrls.includes(resolved)) sitemapUrls.push(resolved);
    }
  }

  const queue = [`${origin}/`, ...entries.map((e) => e.loc).filter(sameOrigin)];
  const queued = new Set(queue);
  let truncated = false;
  while (queue.length) {
    const url = queue.shift() ?? "";
    if (targets.size >= options.maxPages) {
      truncated = true;
      break;
    }
    const result = await get(url);
    if (result.status !== 200 || !/html/i.test(result.contentType)) continue;
    if (!sameOrigin(result.finalUrl) || pages.has(result.finalUrl)) continue;
    const facts = extractPage(result.finalUrl, result.body);
    pages.set(result.finalUrl, { fetch: result, facts });
    for (const link of facts.links) {
      if (sameOrigin(link) && !queued.has(link)) {
        queued.add(link);
        queue.push(link);
      }
    }
  }

  // Canonicals can point somewhere no link or sitemap entry does.
  for (const { facts } of pages.values()) {
    const canonical = facts?.canonical;
    if (canonical && sameOrigin(canonical) && !targets.has(canonical)) {
      if (targets.size >= options.maxPages) truncated = true;
      else await get(canonical);
    }
  }

  const probes: AuditInput["probes"] = {
    missingPageStatus: null,
    httpToHttps: null,
    altHost: null,
  };
  if (source.mode === "live") {
    const missing = await source.get(`${origin}/seo-site-agent-missing-page-check`, guard);
    probes.missingPageStatus = missing.error ? null : missing.status;
    const url = new URL(origin);
    if (url.protocol === "https:") {
      const http = await source.get(`http://${url.host}/`, guard);
      // No answer on http is not the same as "http does not redirect".
      probes.httpToHttps = http.error || http.hops.length === 0 ? null : http.hops;
    }
    const altHost = url.hostname.startsWith("www.") ? url.hostname.slice(4) : `www.${url.hostname}`;
    const alt = await source.get(`${url.protocol}//${altHost}/`, guard);
    probes.altHost = alt.error || alt.hops.length === 0 ? null : alt.hops;
  }

  return {
    origin,
    mode: source.mode,
    pages,
    targets,
    sitemap: { url: sitemapUrls[0] ?? "", found: sitemapFound, files: sitemapFiles, entries },
    robots,
    probes,
    truncated,
    refused: null,
  };
}
