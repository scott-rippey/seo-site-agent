export type Severity = "high" | "medium" | "low" | "info";

export type Batch =
  | "urls-and-redirects"
  | "titles-and-descriptions"
  | "structured-data"
  | "sitemap-and-robots"
  | "internal-links"
  | "content-visibility"
  | "images"
  | "ai-crawlers";

export interface Finding {
  /** Stable rule id, e.g. "canonical-redirects". */
  rule: string;
  /** rule + subject. Two audits are compared on this, so it must not contain dates or counts. */
  key: string;
  severity: Severity;
  batch: Batch;
  title: string;
  detail: string;
  evidence: Record<string, string | number | string[]>;
  /**
   * Every address that had to be fetched for this finding to be judged. A later audit may
   * call the finding fixed only if it fetched all of them. Empty for site-wide findings.
   */
  inputs: string[];
}

export interface Hop {
  url: string;
  status: number;
}

export interface FetchResult {
  requested: string;
  /** Every response in order; the last one is the final answer. */
  hops: Hop[];
  status: number;
  finalUrl: string;
  contentType: string;
  /** One entry per X-Robots-Tag header line on the final response. */
  xRobotsTag: string[];
  body: string;
  error?: string;
  /** True when the audit chose not to make the request (robots.txt, for example). */
  refused?: boolean;
}

export interface JsonLdBlock {
  raw: string;
  data?: unknown;
  error?: string;
}

export interface PageFacts {
  url: string;
  htmlBytes: number;
  lang: string | null;
  title: string | null;
  titleCount: number;
  description: string | null;
  /** The content of each meta robots and meta googlebot tag. */
  robotsMeta: string[];
  canonical: string | null;
  canonicalCount: number;
  /** The canonical href exactly as written. */
  canonicalRaw: string | null;
  canonicalInHead: boolean;
  /** First element in <head> that does not belong there, if tags that matter come after it. */
  headBrokenBy: string | null;
  hreflang: { lang: string; href: string }[];
  hasFavicon: boolean;
  metaRefresh: string | null;
  /** <a> elements a crawler cannot follow: no href but a click handler, or a javascript: href. */
  uncrawlableLinks: number;
  /** Scripts, stylesheets and frames loaded over http from an https page. */
  insecureResources: string[];
  ogUrl: string | null;
  ogImage: string | null;
  h1: string[];
  /** Words of visible text in the HTML as served, before any JavaScript runs. */
  words: number;
  visibleText: string;
  scripts: number;
  /** Absolute URLs, fragment removed, as written in the page (not followed). */
  links: string[];
  images: { src: string; alt: string | null; hasSize: boolean }[];
  jsonLd: JsonLdBlock[];
}

export interface SitemapEntry {
  loc: string;
  lastmod: string | null;
  hasPriority: boolean;
  hasChangefreq: boolean;
}

export interface AuditInput {
  origin: string;
  mode: "live" | "directory";
  pages: Map<string, { fetch: FetchResult; facts: PageFacts | null }>;
  /** Resolution of every URL the site points at (links, canonicals, sitemap entries). */
  targets: Map<string, FetchResult>;
  /** `files` are the sitemap addresses that were read, index files and their children. */
  sitemap: { url: string; found: boolean; files: string[]; entries: SitemapEntry[] };
  robots: { found: boolean; body: string; status: number; isHtml: boolean; bytes: number };
  probes: {
    missingPageStatus: number | null;
    /** Null when the http address could not be reached at all. */
    httpToHttps: Hop[] | null;
    altHost: Hop[] | null;
  };
  truncated: boolean;
  /** Set when the crawl was refused, with the reason. No pages were fetched. */
  refused: string | null;
}

export interface AuditOutput {
  schema: 2;
  tool: string;
  origin: string;
  mode: "live" | "directory";
  pagesChecked: string[];
  /** Every address that answered successfully (status 200), pages and non-pages alike. */
  checked: string[];
  /**
   * Every address the site itself points at: links between its pages, canonical tags, sitemap
   * entries. An address that is no longer here is one the site has stopped pointing at.
   * Absent in files written before 0.1.6.
   */
  referenced?: string[];
  /**
   * Addresses whose content was parsed: pages that loaded as HTML, and sitemap files. Narrower
   * than `checked`, which also holds pages that were requested and failed.
   * Absent in files written before 0.1.6.
   */
  read?: string[];
  /** Rules that could not run in this audit, so their absence proves nothing. */
  rulesNotRun: string[];
  truncated: boolean;
  notRun: string[];
  findings: Finding[];
}
