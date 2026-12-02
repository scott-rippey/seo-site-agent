import { hasPath, jsonLdItems, jsonLdNodes, normalizeText } from "./html.ts";
import { FEATURE_RULES, RETIRED_FEATURES } from "./structured-data.ts";
import { createHash } from "node:crypto";
import { blocksSnippet, googleDirectives, isAllowed, isNoindex, namesAgent } from "./robots.ts";
import { AI_CRAWLERS, UNLISTED_AI_AGENTS } from "./ai-crawlers.ts";
import type { AuditInput, Batch, Finding, PageFacts, Severity } from "./types.ts";

const HTML_LIMIT_BYTES = 2_000_000;
const THIN_HTML_WORDS = 50;

export function runChecks(input: AuditInput): Finding[] {
  const findings: Finding[] = [];
  const live = input.mode === "live";
  const path = (url: string) => url.replace(input.origin, "") || "/";
  const add = (
    rule: string,
    subject: string,
    severity: Severity,
    batch: Batch,
    title: string,
    detail: string,
    evidence: Finding["evidence"],
    // Defaults to the page the finding is about. Pass the full list when more than one
    // address had to be fetched to judge it, and [] for a site-wide finding.
    inputs: string[] = typeof evidence.url === "string" ? [evidence.url] : [],
  ) =>
    findings.push({
      rule,
      key: `${rule}:${subject}`,
      severity,
      batch,
      title,
      detail,
      evidence,
      inputs,
    });

  const pages = [...input.pages.values()].flatMap((p) => (p.facts ? [p.facts] : []));
  const pageUrls = new Set(pages.map((p) => p.url));
  const sitemapUrls = new Set(input.sitemap.entries.map((e) => e.loc));
  const finalOf = (url: string) => input.targets.get(url)?.finalUrl ?? url;
  const redirected = (url: string) => {
    const target = input.targets.get(url);
    return live && target && target.hops.length > 1 ? target : null;
  };
  const broken = (url: string) => {
    const target = input.targets.get(url);
    // Broken means the server answered with an error. No answer at all (a timeout, an address
    // the audit declined to fetch) is unknown, and unknown is never reported as a fault.
    return target && target.status >= 400 ? target : null;
  };
  // Only directives addressed to Google or to every crawler count. A header line for another
  // crawler, or a value such as max-image-preview:none, must not read as noindex.
  const directives = (page: PageFacts) =>
    googleDirectives(page.robotsMeta, input.pages.get(page.url)?.fetch.xRobotsTag ?? []);
  const robotsRules = (page: PageFacts) => [...directives(page)].join(", ");
  const noindex = (page: PageFacts) => isNoindex(directives(page));
  // Built once: sitemaps can hold tens of thousands of entries.
  const sitemapFinals = new Set(input.sitemap.entries.map((e) => finalOf(e.loc)));

  for (const page of pages) {
    const at = path(page.url);
    if (!page.title) {
      add(
        "title-missing",
        at,
        "high",
        "titles-and-descriptions",
        `No title on ${at}`,
        "The page has no <title>. Search results need one to show.",
        { url: page.url },
      );
    }
    if (!page.description) {
      add(
        "description-missing",
        at,
        "low",
        "titles-and-descriptions",
        `No meta description on ${at}`,
        "Google builds the snippet from the page text when there is no description, so this is optional. A written one gives some control over what is shown.",
        { url: page.url },
      );
    }
    if (page.h1.length === 0) {
      add(
        "h1-missing",
        at,
        "low",
        "titles-and-descriptions",
        `No H1 heading on ${at}`,
        "The page has no top-level heading in the HTML as served. Google does not require one, but a clear main heading helps it choose a title for the result.",
        { url: page.url },
      );
    }

    if (!page.canonical) {
      add(
        "canonical-missing",
        at,
        "low",
        "urls-and-redirects",
        `No canonical tag on ${at}`,
        "Not required. A canonical tag is the recommended way to say which address is the preferred one when a page can be reached at more than one.",
        { url: page.url },
      );
    } else {
      if (page.canonicalCount > 1) {
        add(
          "canonical-multiple",
          at,
          "medium",
          "urls-and-redirects",
          `More than one canonical tag on ${at}`,
          "Conflicting canonical tags can all be ignored.",
          { url: page.url, count: page.canonicalCount },
        );
      }
      const hop = redirected(page.canonical);
      const dead = broken(page.canonical);
      if (dead) {
        add(
          "canonical-broken",
          at,
          "high",
          "urls-and-redirects",
          `Canonical on ${at} points at a page that fails`,
          "The preferred address this page names does not load.",
          { url: page.url, canonical: page.canonical, status: dead.status },
        );
      } else if (hop) {
        add(
          "canonical-redirects",
          at,
          "high",
          "urls-and-redirects",
          `Canonical on ${at} points at a redirect`,
          "The page names one address as preferred, but the server redirects that address somewhere else.",
          { url: page.url, canonical: page.canonical, redirectsTo: hop.finalUrl },
        );
      }
    }

    if (noindex(page) && sitemapUrls.has(page.url)) {
      add(
        "noindex-in-sitemap",
        at,
        "high",
        "sitemap-and-robots",
        `${at} is in the sitemap but marked noindex`,
        "The sitemap asks for this page to be indexed and the page itself says not to.",
        { url: page.url, robots: robotsRules(page) },
      );
    }

    if (noindex(page)) {
      const { pathname, search } = new URL(page.url);
      const blocked =
        input.robots.found && !isAllowed(input.robots.body, "Googlebot", pathname + search);
      if (blocked) {
        add(
          "noindex-blocked-by-robots",
          at,
          "high",
          "sitemap-and-robots",
          `${at} is marked noindex but robots.txt stops Google from reading it`,
          "Google has to fetch a page to see its noindex. Blocked in robots.txt, the page can stay in results.",
          { url: page.url, rules: robotsRules(page) },
        );
      } else {
        add(
          "page-noindex",
          at,
          "info",
          "sitemap-and-robots",
          `${at} is set to stay out of search results`,
          "Listed so the choice is a conscious one. The rule can come from a meta tag or from the X-Robots-Tag response header.",
          { url: page.url, rules: robotsRules(page) },
        );
      }
    }
    if (blocksSnippet(directives(page))) {
      add(
        "snippet-blocked",
        at,
        "info",
        "titles-and-descriptions",
        `${at} blocks its text from being shown in results`,
        "nosnippet and max-snippet:0 remove the text snippet, and also keep the page from being used in Google's AI Overviews and AI Mode.",
        { url: page.url, rules: robotsRules(page) },
      );
    }
    if (page.headBrokenBy) {
      add(
        "head-broken",
        at,
        "high",
        "titles-and-descriptions",
        `A <${page.headBrokenBy}> inside <head> on ${at} cuts off the tags after it`,
        "Google stops reading <head> at the first element that does not belong there, so the title, canonical or robots tags after it are ignored.",
        { url: page.url, element: page.headBrokenBy },
      );
    }
    if (page.canonical && !page.canonicalInHead) {
      add(
        "canonical-outside-head",
        at,
        "high",
        "urls-and-redirects",
        `The canonical tag on ${at} is not inside <head>`,
        "A canonical tag is only accepted in the <head> section.",
        { url: page.url, canonical: page.canonicalRaw ?? "" },
      );
    }
    if (
      page.canonicalRaw &&
      page.url.startsWith("https://") &&
      /^http:\/\//i.test(page.canonicalRaw)
    ) {
      add(
        "canonical-to-http",
        at,
        "high",
        "urls-and-redirects",
        `The canonical tag on ${at} points at the http address`,
        "A secure page naming an insecure address as preferred sends conflicting signals.",
        { url: page.url, canonical: page.canonicalRaw },
      );
    }
    if (page.canonicalRaw && !/^https?:\/\//i.test(page.canonicalRaw)) {
      add(
        "canonical-relative",
        at,
        "low",
        "urls-and-redirects",
        `The canonical tag on ${at} uses a relative address`,
        "Google recommends a full address, starting with https://, in canonical tags.",
        { url: page.url, canonical: page.canonicalRaw },
      );
    }
    if (page.metaRefresh && /url\s*=/i.test(page.metaRefresh)) {
      add(
        "meta-refresh-redirect",
        at,
        "medium",
        "urls-and-redirects",
        `${at} redirects with a meta refresh tag`,
        "A server redirect is the reliable way. Google reads an instant meta refresh as permanent and a delayed one as temporary.",
        { url: page.url, content: page.metaRefresh },
      );
    }
    if (page.uncrawlableLinks) {
      add(
        "links-not-crawlable",
        at,
        "low",
        "internal-links",
        `${page.uncrawlableLinks} link(s) on ${at} cannot be followed by a crawler`,
        "They work through a click handler or a javascript: address instead of an href with a real address.",
        { url: page.url, count: page.uncrawlableLinks },
      );
    }
    if (page.insecureResources.length) {
      add(
        "insecure-resources",
        at,
        "medium",
        "urls-and-redirects",
        `${at} loads files over http`,
        "A secure page should load its scripts, styles and frames over https. Browsers block or warn about the rest.",
        { url: page.url, resources: page.insecureResources },
      );
    }
    for (const alternate of page.hreflang) {
      const code = alternate.lang.toLowerCase();
      if (code !== "x-default" && !/^[a-z]{2}(-[a-z]{4})?(-[a-z]{2})?$/.test(code)) {
        add(
          "hreflang-invalid-code",
          `${at}#${alternate.lang}`,
          "medium",
          "urls-and-redirects",
          `hreflang "${alternate.lang}" on ${at} is not a valid language code`,
          "The value must be a two-letter language code, optionally followed by a script and a two-letter region.",
          { url: page.url, hreflang: alternate.lang },
        );
      }
      if (!/^https?:\/\//i.test(alternate.href)) {
        add(
          "hreflang-relative",
          `${at}#${alternate.lang}`,
          "medium",
          "urls-and-redirects",
          `hreflang "${alternate.lang}" on ${at} uses a relative address`,
          "hreflang addresses must be full addresses.",
          { url: page.url, href: alternate.href },
        );
        continue;
      }
      const other = input.pages.get(finalOf(alternate.href))?.facts;
      if (
        other &&
        other.url !== page.url &&
        !other.hreflang.some((back) => finalOf(back.href) === page.url)
      ) {
        add(
          "hreflang-no-return",
          `${at}#${alternate.lang}`,
          "medium",
          "urls-and-redirects",
          `${at} names ${path(other.url)} as a language version, but that page does not link back`,
          "Language versions must name each other. A one-way link is ignored.",
          { url: page.url, other: other.url, hreflang: alternate.lang },
        );
      }
    }

    page.jsonLd.forEach((block, index) => {
      if (block.error) {
        add(
          "structured-data-invalid",
          `${at}#${index}`,
          "high",
          "structured-data",
          `Structured data on ${at} is not valid JSON`,
          "A block that does not parse is ignored entirely.",
          { url: page.url, error: block.error, starts: block.raw.trim().slice(0, 80) },
        );
      }
    });
    const visible = normalizeText(page.visibleText);
    const hiddenAnswers: string[] = [];
    for (const block of page.jsonLd) {
      for (const { type, node } of jsonLdNodes(block.data)) {
        if (!type.includes("Question")) continue;
        const answer = node.acceptedAnswer as { text?: unknown } | undefined;
        const text = typeof answer?.text === "string" ? normalizeText(answer.text) : "";
        const sample = text.split(" ").slice(0, 8).join(" ");
        if (sample && !visible.includes(sample)) hiddenAnswers.push(String(node.name ?? ""));
      }
    }
    if (hiddenAnswers.length) {
      add(
        "structured-data-not-on-page",
        at,
        "high",
        "structured-data",
        `${hiddenAnswers.length} FAQ answer(s) on ${at} are in the structured data but not in the page`,
        "The answers are missing from the HTML the server sends. Structured data has to describe content that is on the page.",
        { url: page.url, questions: hiddenAnswers },
      );
    }

    for (const block of page.jsonLd) {
      for (const { type, node } of jsonLdItems(block.data)) {
        for (const rule of FEATURE_RULES) {
          const matched = rule.types.find((name) => type.includes(name));
          if (!matched) continue;
          const missing = [
            ...rule.required.filter((property) => !hasPath(node, property)),
            ...rule.oneOf
              .filter((group) => !group.some((property) => hasPath(node, property)))
              .map((group) => `one of: ${group.join(", ")}`),
          ];
          if (missing.length) {
            add(
              "structured-data-incomplete",
              `${at}#${matched}:${String(node.name ?? node.url ?? "")}`,
              "medium",
              "structured-data",
              `${matched} data on ${at} is missing what Google requires`,
              `Without the required properties the item is not eligible for the ${rule.feature} rich result.`,
              { url: page.url, type: matched, missing, source: rule.url },
            );
          }
        }
        for (const retired of RETIRED_FEATURES) {
          if (!type.includes(retired.type)) continue;
          add(
            "structured-data-retired",
            `${at}#${retired.type}`,
            "info",
            "structured-data",
            `${retired.type} data on ${at} no longer produces a search feature`,
            `Google has ${retired.status === "removed" ? "removed" : "started phasing out"} the ${retired.feature} rich result. The markup is harmless. Do not expect anything from it.`,
            { url: page.url, type: retired.type, source: retired.url },
          );
        }
      }
    }

    if (page.words < THIN_HTML_WORDS && page.scripts > 0) {
      add(
        "content-needs-javascript",
        at,
        "high",
        "content-visibility",
        `${at} has almost no content until JavaScript runs`,
        "The HTML as served holds very little text. Anything that does not run JavaScript sees an empty page.",
        { url: page.url, wordsInHtml: page.words, scripts: page.scripts },
      );
    }
    if (page.htmlBytes > HTML_LIMIT_BYTES) {
      add(
        "html-too-large",
        at,
        "medium",
        "content-visibility",
        `${at} is over 2 MB of HTML`,
        "Content past the crawler's size limit is not read.",
        { url: page.url, bytes: page.htmlBytes },
      );
    }

    // alt="" is correct for a decorative image; only a missing attribute is a problem.
    const noAlt = page.images.filter((img) => img.alt === null).map((img) => img.src);
    if (noAlt.length) {
      add(
        "image-alt-missing",
        at,
        "low",
        "images",
        `${noAlt.length} image(s) on ${at} have no alt attribute`,
        "Images without alt text cannot be described to search engines or screen readers.",
        { url: page.url, images: noAlt },
      );
    }
    const noSize = page.images.filter((img) => !img.hasSize).length;
    if (noSize) {
      add(
        "image-size-missing",
        at,
        "low",
        "images",
        `${noSize} image(s) on ${at} have no width and height`,
        "Not a search rule. Images without both can make the layout jump while loading, which counts against the layout-shift measure in Core Web Vitals.",
        { url: page.url, count: noSize },
      );
    }
  }

  // Whole-site checks.
  if (!input.sitemap.found) {
    add(
      "sitemap-missing",
      "site",
      "low",
      "sitemap-and-robots",
      "No sitemap found",
      "Optional for a small site whose pages are all linked from each other. Useful for large sites, new sites, and pages that few others link to.",
      { looked: input.sitemap.url },
    );
  }
  for (const entry of input.sitemap.entries) {
    const hop = redirected(entry.loc);
    const dead = broken(entry.loc);
    if (dead) {
      add(
        "sitemap-url-broken",
        path(entry.loc),
        "high",
        "sitemap-and-robots",
        `Sitemap lists ${path(entry.loc)}, which fails`,
        "A sitemap should list only pages that load.",
        { url: entry.loc, status: dead.status },
        [entry.loc, ...input.sitemap.files],
      );
    } else if (hop) {
      add(
        "sitemap-url-redirects",
        path(entry.loc),
        "high",
        "sitemap-and-robots",
        `Sitemap lists ${path(entry.loc)}, which redirects`,
        "A sitemap should list the final address of each page, not one that redirects.",
        { url: entry.loc, redirectsTo: hop.finalUrl },
        [entry.loc, ...input.sitemap.files],
      );
    }
  }
  if (input.sitemap.found) {
    for (const page of pages) {
      const selfCanonical = !page.canonical || finalOf(page.canonical) === page.url;
      const listed = sitemapFinals.has(page.url);
      if (!listed && selfCanonical && !noindex(page)) {
        add(
          "page-not-in-sitemap",
          path(page.url),
          "info",
          "sitemap-and-robots",
          `${path(page.url)} is not in the sitemap`,
          "The page is reachable by links and indexable, but the sitemap leaves it out. Search engines can still find it through the links.",
          { url: page.url },
        );
      }
    }
  }

  const linksTo = new Map<string, Set<string>>();
  const inbound = new Map<string, Set<string>>();
  for (const page of pages) {
    for (const link of page.links) {
      if (new URL(link).origin !== input.origin) continue;
      if (!linksTo.has(link)) linksTo.set(link, new Set());
      linksTo.get(link)?.add(page.url);
      const final = finalOf(link);
      if (final !== page.url) {
        if (!inbound.has(final)) inbound.set(final, new Set());
        inbound.get(final)?.add(page.url);
      }
    }
  }
  for (const [link, from] of linksTo) {
    const hop = redirected(link);
    const dead = broken(link);
    if (dead) {
      add(
        "link-broken",
        path(link),
        "medium",
        "internal-links",
        `Links to ${path(link)} are broken`,
        "Pages on the site link to an address that does not load. A missing page is not a penalty, but the link leads visitors and crawlers nowhere.",
        { url: link, status: dead.status, linkedFrom: [...from].map(path) },
        [link, ...from],
      );
    } else if (hop) {
      add(
        "link-redirects",
        path(link),
        "medium",
        "internal-links",
        `Links to ${path(link)} go through a redirect`,
        "Internal links should point straight at the final address.",
        { url: link, redirectsTo: hop.finalUrl, linkedFrom: [...from].map(path) },
        [link, ...from],
      );
    }
  }
  if (pages.length > 1) {
    for (const page of pages) {
      const isHome = new URL(page.url).pathname === "/";
      if (!isHome && !inbound.has(page.url)) {
        add(
          "orphan-page",
          path(page.url),
          "medium",
          "internal-links",
          `No page links to ${path(page.url)}`,
          "It was found through the sitemap only. Pages nothing links to are hard to discover and look unimportant.",
          { url: page.url },
        );
      }
      const leadsSomewhere = page.links.some((link) => {
        const final = finalOf(link);
        return final !== page.url && pageUrls.has(final);
      });
      if (!leadsSomewhere) {
        add(
          "dead-end-page",
          path(page.url),
          "low",
          "internal-links",
          `${path(page.url)} links to no other page on the site`,
          "In the HTML as served there is no link from this page to the rest of the site. Not a search rule, but links are how crawlers and visitors move on from a page.",
          { url: page.url },
        );
      }
    }
  }

  const duplicates = (field: "title" | "description", rule: string, label: string) => {
    const groups = new Map<string, string[]>();
    for (const page of pages) {
      const value = page[field];
      // A page that defers to another address is expected to share its text.
      if (!value || (page.canonical && finalOf(page.canonical) !== page.url)) continue;
      groups.set(value, [...(groups.get(value) ?? []), page.url]);
    }
    for (const [value, urls] of groups) {
      if (urls.length > 1) {
        // Keyed on the shared text, not on the list of pages, so the finding keeps its
        // identity between audits when a page joins or leaves the group.
        add(
          rule,
          createHash("sha256").update(value).digest("hex").slice(0, 12),
          "medium",
          "titles-and-descriptions",
          `${urls.length} pages share the same ${label}`,
          `Each page needs its own ${label} so search results can tell them apart.`,
          { value, pages: urls.map(path).sort() },
          urls,
        );
      }
    }
  };
  duplicates("title", "title-duplicate", "title");
  duplicates("description", "description-duplicate", "meta description");

  if (input.robots.found) {
    if (!isAllowed(input.robots.body, "Googlebot", "/")) {
      add(
        "robots-blocks-site",
        "site",
        "high",
        "sitemap-and-robots",
        "robots.txt blocks the whole site from Google",
        "Googlebot is not allowed to fetch the home page.",
        { robots: input.robots.body.slice(0, 400) },
      );
    }
    const unlisted = UNLISTED_AI_AGENTS.filter((bot) => namesAgent(input.robots.body, bot.agent));
    if (unlisted.length) {
      add(
        "robots-unlisted-ai-token",
        "site",
        "low",
        "ai-crawlers",
        `robots.txt has rules for ${unlisted.length} AI crawler name(s) the vendor does not list`,
        "These names are not on the vendor's current list of crawlers, so the rules do nothing for that vendor's crawlers today.",
        { tokens: unlisted.map((bot) => `${bot.agent} (${bot.vendor})`) },
      );
    }
    const blocked = AI_CRAWLERS.filter((bot) => !isAllowed(input.robots.body, bot.agent, "/"));
    if (blocked.length) {
      add(
        "ai-crawlers-blocked",
        "site",
        "info",
        "ai-crawlers",
        `robots.txt blocks ${blocked.length} AI crawler(s)`,
        "This may be deliberate. Listed so the choice is a conscious one: search and user-request crawlers affect whether AI assistants can cite the site; training crawlers do not.",
        { blocked: blocked.map((bot) => `${bot.agent} (${bot.vendor}, ${bot.purpose})`) },
      );
    }
  }

  if (live && (input.robots.status >= 500 || input.robots.status === 429)) {
    add(
      "robots-unreachable",
      "site",
      "high",
      "sitemap-and-robots",
      `robots.txt answers with an error (${input.robots.status})`,
      "When robots.txt returns a server error, Google stops crawling the site until it can read the file.",
      { status: input.robots.status },
    );
  }
  if (input.robots.isHtml) {
    add(
      "robots-is-html",
      "site",
      "medium",
      "sitemap-and-robots",
      "The robots.txt address returns a web page",
      "A site without a robots.txt should answer with a 404 there. A web page served with 200, often the app's fallback page, is not a valid robots file.",
      { status: input.robots.status },
    );
  }
  if (input.robots.bytes > 500 * 1024) {
    add(
      "robots-too-large",
      "site",
      "medium",
      "sitemap-and-robots",
      "robots.txt is over 500 KiB",
      "Google reads only the first 500 KiB. Rules after that are ignored.",
      { bytes: input.robots.bytes },
    );
  }
  for (const entry of input.sitemap.entries) {
    if (!/^https?:\/\//i.test(entry.loc)) {
      add(
        "sitemap-url-relative",
        entry.loc,
        "medium",
        "sitemap-and-robots",
        `Sitemap entry ${entry.loc} is not a full address`,
        "Sitemap entries must be full addresses.",
        { loc: entry.loc },
      );
    }
  }
  const home = pages.find((page) => new URL(page.url).pathname === "/");
  if (home && !home.hasFavicon) {
    add(
      "favicon-missing",
      "site",
      "low",
      "titles-and-descriptions",
      "The home page does not declare a favicon",
      'Google shows a site\'s icon in results only when the home page has a <link rel="icon"> tag.',
      { url: home.url },
    );
  }
  const temporary = (hops: { url: string; status: number }[] | null, what: string, key: string) => {
    const first = hops?.[0];
    if (first && [302, 303, 307].includes(first.status)) {
      add(
        "redirect-temporary",
        key,
        "medium",
        "urls-and-redirects",
        `${what} uses a temporary redirect (${first.status})`,
        "This move is permanent, so it should be a 301 or 308. A temporary redirect does not pass the preferred address on.",
        { hops: (hops ?? []).map((hop) => `${hop.status} ${hop.url}`) },
      );
    }
  };
  temporary(input.probes.httpToHttps, "The redirect from http to https", "http");
  temporary(input.probes.altHost, "The redirect between the www and non-www address", "host");

  if (input.probes.missingPageStatus === 200) {
    add(
      "soft-404",
      "site",
      "high",
      "urls-and-redirects",
      "Missing pages return 200 instead of 404",
      "An address that does not exist answers as if it were a real page, so junk addresses can be indexed.",
      { status: 200 },
    );
  }
  const httpHops = input.probes.httpToHttps;
  if (httpHops && !httpHops.some((hop) => hop.url.startsWith("https://"))) {
    add(
      "http-not-redirected",
      "site",
      "high",
      "urls-and-redirects",
      "The http address does not redirect to https",
      "Both versions of the site are reachable.",
      { hops: httpHops.map((h) => `${h.status} ${h.url}`) },
    );
  }
  const alt = input.probes.altHost;
  const altEnd = alt?.at(-1);
  if (alt && altEnd && altEnd.status === 200 && new URL(altEnd.url).origin !== input.origin) {
    add(
      "host-not-consolidated",
      "site",
      "medium",
      "urls-and-redirects",
      "The www and non-www addresses both serve the site",
      "One should redirect to the other so the site has a single address.",
      { hops: alt.map((h) => `${h.status} ${h.url}`) },
    );
  }
  for (const [url, target] of input.targets) {
    if (live && target.hops.length > 2 && new URL(url).origin === input.origin) {
      add(
        "redirect-chain",
        path(url),
        "low",
        "urls-and-redirects",
        `${path(url)} redirects more than once`,
        "Each extra hop slows the visit and can lose the crawler.",
        { hops: target.hops.map((h) => `${h.status} ${h.url}`) },
      );
    }
  }

  const order: Severity[] = ["high", "medium", "low", "info"];
  return findings.sort(
    (a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || a.key.localeCompare(b.key),
  );
}
