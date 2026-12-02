import { parseDocument, DomUtils } from "htmlparser2";
import type { JsonLdBlock, PageFacts, SitemapEntry } from "./types.ts";

type Node = ReturnType<typeof parseDocument>["children"][number];
type Element = Extract<Node, { attribs: Record<string, string> }>;

const HIDDEN = new Set(["script", "style", "noscript", "template", "svg", "head"]);

function visibleText(nodes: Node[]): string {
  let out = "";
  for (const node of nodes) {
    if (node.type === "text") out += node.data + " ";
    else if ("children" in node && !("name" in node && HIDDEN.has(node.name))) {
      out += visibleText(node.children as Node[]);
    }
  }
  return out;
}

export function normalizeText(text: string): string {
  return text
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .toLowerCase();
}

/** Absolute URL without its fragment, or null when the href is not a web link. */
export function resolveUrl(href: string, base: string): string | null {
  const trimmed = href.trim();
  if (!trimmed || /^(mailto|tel|javascript|data|sms):/i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.hash = "";
    return url.href;
  } catch {
    return null;
  }
}

export function extractPage(url: string, html: string): PageFacts {
  const doc = parseDocument(html);
  const all = (name: string) => DomUtils.getElementsByTagName(name, doc, true) as Element[];
  const text = (el: Element) => DomUtils.textContent(el).replace(/\s+/g, " ").trim();
  const meta = (key: string): string | null => {
    const el = all("meta").find(
      (m) => (m.attribs.name ?? m.attribs.property ?? "").toLowerCase() === key,
    );
    return el?.attribs.content?.trim() ?? null;
  };

  const titles = all("title").filter((t) => {
    // An <svg><title> is not the page title.
    let parent = t.parent as Node | null;
    while (parent) {
      if ("name" in parent && parent.name === "svg") return false;
      parent = parent.parent as Node | null;
    }
    return true;
  });
  const canonicals = all("link").filter(
    (l) => (l.attribs.rel ?? "").toLowerCase().split(/\s+/).includes("canonical") && l.attribs.href,
  );
  const body = visibleText(doc.children).replace(/\s+/g, " ").trim();

  const jsonLd: JsonLdBlock[] = all("script")
    .filter((s) => (s.attribs.type ?? "").toLowerCase() === "application/ld+json")
    .map((s) => {
      const raw = DomUtils.textContent(s);
      try {
        return { raw, data: JSON.parse(raw) as unknown };
      } catch (error) {
        return { raw, error: (error as Error).message };
      }
    });

  // Relative addresses in a page are resolved against its <base href>, when it has one.
  const baseHref = all("base").find((b) => b.attribs.href)?.attribs.href;
  const base = (baseHref ? resolveUrl(baseHref, url) : null) ?? url;

  const links = new Set<string>();
  for (const a of all("a")) {
    const resolved = a.attribs.href === undefined ? null : resolveUrl(a.attribs.href, base);
    if (resolved) links.add(resolved);
  }

  const canonicalHref = canonicals[0]?.attribs.href;
  const head = all("head")[0];
  // The <head> tag may be left out of valid HTML. Without one, anything that is not inside
  // <body> counts as head content.
  const inHead = (el: Element) => {
    let parent = el.parent as Node | null;
    while (parent) {
      if (head ? parent === head : "name" in parent && parent.name === "body") return Boolean(head);
      parent = parent.parent as Node | null;
    }
    return !head;
  };
  const robotsMeta = all("meta")
    .filter((m) => ["robots", "googlebot"].includes((m.attribs.name ?? "").toLowerCase()))
    .map((m) => m.attribs.content ?? "");

  // Google stops reading <head> at the first element that does not belong there.
  const HEAD_OK = new Set([
    "title",
    "meta",
    "link",
    "script",
    "style",
    "base",
    "noscript",
    "template",
  ]);
  const MATTERS = (el: Element) =>
    el.name === "title" ||
    (el.name === "meta" && /^(robots|googlebot|description)$/i.test(el.attribs.name ?? "")) ||
    (el.name === "link" && /canonical|alternate/i.test(el.attribs.rel ?? ""));
  let headBrokenBy: string | null = null;
  if (head) {
    const children = (head.children as Node[]).filter((n): n is Element => "attribs" in n);
    const bad = children.findIndex((el) => !HEAD_OK.has(el.name));
    if (bad !== -1 && children.slice(bad + 1).some(MATTERS))
      headBrokenBy = children[bad]?.name ?? null;
  }

  const refresh = all("meta").find(
    (m) => (m.attribs["http-equiv"] ?? "").toLowerCase() === "refresh",
  );
  const secure = url.startsWith("https://");
  const insecureResources = secure
    ? [
        ...all("script").map((el) => el.attribs.src),
        ...all("iframe").map((el) => el.attribs.src),
        ...all("link")
          .filter((el) => /stylesheet/i.test(el.attribs.rel ?? ""))
          .map((el) => el.attribs.href),
      ].filter((src): src is string => typeof src === "string" && /^http:\/\//i.test(src.trim()))
    : [];

  return {
    url,
    htmlBytes: Buffer.byteLength(html),
    lang: all("html")[0]?.attribs.lang?.trim() || null,
    title: titles[0] ? text(titles[0]) || null : null,
    titleCount: titles.length,
    description: meta("description"),
    robotsMeta,
    canonical: canonicalHref ? resolveUrl(canonicalHref, base) : null,
    canonicalCount: canonicals.length,
    canonicalRaw: canonicalHref?.trim() ?? null,
    canonicalInHead: canonicals[0] ? inHead(canonicals[0]) : false,
    headBrokenBy,
    hreflang: all("link")
      .filter((l) => /alternate/i.test(l.attribs.rel ?? "") && l.attribs.hreflang && l.attribs.href)
      .map((l) => ({ lang: l.attribs.hreflang ?? "", href: l.attribs.href ?? "" })),
    hasFavicon: all("link").some((l) => /(^|\s)icon(\s|$)/i.test(l.attribs.rel ?? "")),
    metaRefresh: refresh?.attribs.content ?? null,
    // A named anchor without an href is normal. One that acts as a link through a click
    // handler, or a javascript: address, is what a crawler cannot follow.
    uncrawlableLinks: all("a").filter(
      (a) =>
        (a.attribs.href === undefined && a.attribs.onclick !== undefined) ||
        /^\s*javascript:/i.test(a.attribs.href ?? ""),
    ).length,
    insecureResources,
    ogUrl: meta("og:url"),
    ogImage: meta("og:image"),
    h1: all("h1").map(text),
    words: body ? body.split(" ").length : 0,
    visibleText: body,
    scripts: all("script").filter((s) => s.attribs.src).length,
    links: [...links],
    images: all("img").map((img) => ({
      src: img.attribs.src ?? "",
      alt: img.attribs.alt ?? null,
      hasSize: Boolean(img.attribs.width && img.attribs.height),
    })),
    jsonLd,
  };
}

export function parseSitemap(xml: string): { entries: SitemapEntry[]; children: string[] } {
  const doc = parseDocument(xml, { xmlMode: true });
  const child = (el: Element, name: string) => {
    // recurse=false tests only the nodes passed in, so pass the children.
    const found = DomUtils.getElementsByTagName(name, el.children, false) as Element[];
    return found[0] ? DomUtils.textContent(found[0]).trim() : null;
  };
  const entries = (DomUtils.getElementsByTagName("url", doc, true) as Element[])
    .map((el) => ({
      loc: child(el, "loc") ?? "",
      lastmod: child(el, "lastmod"),
      hasPriority: child(el, "priority") !== null,
      hasChangefreq: child(el, "changefreq") !== null,
    }))
    .filter((entry) => entry.loc);
  const children = (DomUtils.getElementsByTagName("sitemap", doc, true) as Element[])
    .map((el) => child(el, "loc") ?? "")
    .filter(Boolean);
  return { entries, children };
}

/** Every object in a JSON-LD block that carries an @type, however deeply nested. */
export function jsonLdNodes(data: unknown): { type: string[]; node: Record<string, unknown> }[] {
  const out: { type: string[]; node: Record<string, unknown> }[] = [];
  const walk = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") {
      const node = value as Record<string, unknown>;
      const type = node["@type"];
      if (typeof type === "string") out.push({ type: [type], node });
      else if (Array.isArray(type)) out.push({ type: type.map(String), node });
      Object.values(node).forEach(walk);
    }
  };
  walk(data);
  return out;
}

/** Items a page presents in their own right: top level, inside @graph, and list items. Not nested values. */
export function jsonLdItems(data: unknown): { type: string[]; node: Record<string, unknown> }[] {
  const out: { type: string[]; node: Record<string, unknown> }[] = [];
  const visit = (value: unknown) => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!value || typeof value !== "object") return;
    const node = value as Record<string, unknown>;
    const raw = node["@type"];
    const type = typeof raw === "string" ? [raw] : Array.isArray(raw) ? raw.map(String) : [];
    if (type.length) out.push({ type, node });
    visit(node["@graph"]);
    if (type.includes("ItemList")) {
      const elements = node.itemListElement;
      for (const element of Array.isArray(elements) ? elements : [elements]) {
        if (element && typeof element === "object")
          visit((element as Record<string, unknown>).item);
      }
    }
  };
  visit(data);
  return out;
}

/** True when a dotted path such as "offers.price" has a non-empty value. Arrays match if any entry does. */
export function hasPath(value: unknown, path: string): boolean {
  const [head, ...rest] = path.split(".");
  if (Array.isArray(value)) return value.some((entry) => hasPath(entry, path));
  if (!value || typeof value !== "object" || !head) return false;
  const next = (value as Record<string, unknown>)[head];
  if (next === undefined || next === null || next === "") return false;
  return rest.length ? hasPath(next, rest.join(".")) : true;
}
