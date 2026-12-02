import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import { extractPage, parseSitemap } from "./html.ts";
import { isAllowed } from "./robots.ts";
import type { AuditInput, FetchResult, Hop, SitemapEntry } from "./types.ts";

export const USER_AGENT = "seo-site-agent/0.1";
const MAX_BODY = 5_000_000;
const MAX_HOPS = 10;

export interface Source {
  origin: string;
  mode: "live" | "directory";
  get(url: string): Promise<FetchResult>;
}

function failed(requested: string, error: string, hops: Hop[] = []): FetchResult {
  return {
    requested,
    hops,
    status: 0,
    finalUrl: requested,
    contentType: "",
    xRobotsTag: "",
    body: "",
    error,
  };
}

export function liveSource(origin: string, delayMs = 150): Source {
  let last = 0;
  return {
    origin,
    mode: "live",
    async get(requested) {
      const hops: Hop[] = [];
      let url = requested;
      for (let i = 0; i <= MAX_HOPS; i++) {
        const wait = last + delayMs - Date.now();
        if (wait > 0) await new Promise((done) => setTimeout(done, wait));
        last = Date.now();
        let response: Response;
        try {
          response = await fetch(url, {
            redirect: "manual",
            headers: { "user-agent": USER_AGENT, accept: "text/html,application/xhtml+xml,*/*" },
            signal: AbortSignal.timeout(20_000),
          });
        } catch (error) {
          return failed(requested, (error as Error).message, hops);
        }
        hops.push({ url, status: response.status });
        const location = response.headers.get("location");
        if (response.status >= 300 && response.status < 400 && location) {
          await response.body?.cancel();
          url = new URL(location, url).href;
          continue;
        }
        const contentType = response.headers.get("content-type") ?? "";
        const readable = /html|xml|text\/plain/i.test(contentType);
        const body = readable ? (await response.text()).slice(0, MAX_BODY) : "";
        if (!readable) await response.body?.cancel();
        return {
          requested,
          hops,
          status: response.status,
          finalUrl: url,
          contentType,
          xRobotsTag: response.headers.get("x-robots-tag") ?? "",
          body,
        };
      }
      return failed(requested, `more than ${MAX_HOPS} redirects`, hops);
    },
  };
}

/** A folder of built HTML (for a site that is not live). Redirects and status codes cannot be observed. */
export function directorySource(dir: string, origin = "http://site.local"): Source {
  const root = resolve(dir);
  return {
    origin,
    mode: "directory",
    get(requested) {
      const url = new URL(requested);
      if (url.origin !== origin) return Promise.resolve(failed(requested, "external"));
      const path = decodeURIComponent(url.pathname);
      const candidates = path.endsWith("/")
        ? [join(root, path, "index.html")]
        : [join(root, path), join(root, `${path}.html`), join(root, path, "index.html")];
      const file = candidates.find(
        (candidate) =>
          resolve(candidate).startsWith(root + sep) &&
          existsSync(candidate) &&
          statSync(candidate).isFile(),
      );
      if (!file) {
        return Promise.resolve({
          requested,
          hops: [{ url: requested, status: 404 }],
          status: 404,
          finalUrl: requested,
          contentType: "",
          xRobotsTag: "",
          body: "",
        });
      }
      const contentType = file.endsWith(".xml")
        ? "application/xml"
        : file.endsWith(".txt")
          ? "text/plain"
          : file.endsWith(".html")
            ? "text/html"
            : "application/octet-stream";
      const readable = contentType !== "application/octet-stream";
      // /faq and /faq/ are the same file here, so both map to one address and are not
      // reported as two pages. Which of them a real server redirects cannot be known.
      const finalUrl =
        file === join(root, path, "index.html") && !path.endsWith("/")
          ? `${origin}${url.pathname}/`
          : requested;
      return Promise.resolve({
        requested,
        hops: [{ url: requested, status: 200 }],
        status: 200,
        finalUrl,
        contentType,
        xRobotsTag: "",
        body: readable ? readFileSync(file, "utf8").slice(0, MAX_BODY) : "",
      });
    },
  };
}

export interface CollectOptions {
  maxPages: number;
  /** Skip URLs robots.txt disallows. On for someone else's site. */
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
  const get = async (url: string) => {
    const known = targets.get(url);
    if (known) return known;
    const result = await source.get(url);
    targets.set(url, result);
    return result;
  };

  const robotsResult = await source.get(`${origin}/robots.txt`);
  const robotsFound = robotsResult.status === 200 && !/html/i.test(robotsResult.contentType);
  const robotsIsHtml = robotsResult.status === 200 && /html/i.test(robotsResult.contentType);
  const robotsBody = robotsFound ? robotsResult.body : "";
  const allowed = (url: string) =>
    !options.respectRobots || isAllowed(robotsBody, USER_AGENT, new URL(url).pathname);

  const declared = [...robotsBody.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1] ?? "");
  const sitemapUrls = declared.length ? declared : [`${origin}/sitemap.xml`];
  const entries: SitemapEntry[] = [];
  let sitemapFound = false;
  for (let i = 0; i < sitemapUrls.length && i < 10; i++) {
    const url = sitemapUrls[i] ?? "";
    const result = await source.get(url);
    if (result.status !== 200 || !/<(urlset|sitemapindex)/i.test(result.body)) continue;
    sitemapFound = true;
    const parsed = parseSitemap(result.body);
    entries.push(...parsed.entries);
    sitemapUrls.push(...parsed.children.filter((child) => !sitemapUrls.includes(child)));
  }

  const queue = [`${origin}/`, ...entries.map((e) => e.loc).filter(sameOrigin)];
  const queued = new Set(queue);
  let truncated = false;
  while (queue.length) {
    const url = queue.shift() ?? "";
    if (!allowed(url)) continue;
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
    if (canonical && sameOrigin(canonical) && allowed(canonical) && !targets.has(canonical)) {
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
    probes.missingPageStatus = (
      await source.get(`${origin}/seo-site-agent-missing-page-check`)
    ).status;
    const url = new URL(origin);
    if (url.protocol === "https:") {
      probes.httpToHttps = (await source.get(`http://${url.host}/`)).hops;
    }
    const altHost = url.hostname.startsWith("www.") ? url.hostname.slice(4) : `www.${url.hostname}`;
    const alt = await source.get(`${url.protocol}//${altHost}/`);
    probes.altHost = alt.error ? null : [...alt.hops, { url: alt.finalUrl, status: alt.status }];
  }

  return {
    origin,
    mode: source.mode,
    pages,
    targets,
    sitemap: { url: sitemapUrls[0] ?? "", found: sitemapFound, entries },
    robots: {
      found: robotsFound,
      body: robotsBody,
      status: robotsResult.status,
      isHtml: robotsIsHtml,
      bytes: Buffer.byteLength(robotsBody),
    },
    probes,
    truncated,
  };
}
