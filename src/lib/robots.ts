interface Rule {
  allow: boolean;
  pattern: RegExp;
  length: number;
}

interface Group {
  agents: string[];
  rules: { allow: boolean; pattern: string }[];
}

export function parseRobots(body: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    const match = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!match) continue;
    const field = (match[1] ?? "").toLowerCase();
    const value = (match[2] ?? "").trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if ((field === "allow" || field === "disallow") && current) {
      // An empty Disallow means "nothing is disallowed".
      if (value) current.rules.push({ allow: field === "allow", pattern: value });
      lastWasAgent = false;
    } else {
      lastWasAgent = false;
    }
  }
  return groups;
}

function compile(pattern: string): RegExp {
  const anchored = pattern.endsWith("$");
  const source = (anchored ? pattern.slice(0, -1) : pattern)
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${source}${anchored ? "$" : ""}`);
}

/** Which group applies: the most specific agent name contained in the crawler's token, else "*". */
function rulesFor(groups: Group[], agent: string): Group["rules"] | null {
  const token = agent.toLowerCase().split("/")[0] ?? "";
  let best = 0;
  for (const group of groups) {
    for (const name of group.agents) {
      if (name !== "*" && token.includes(name) && name.length > best) best = name.length;
    }
  }
  if (best) {
    // Groups naming the same agent are combined.
    return groups
      .filter((g) => g.agents.some((n) => n !== "*" && n.length === best && token.includes(n)))
      .flatMap((g) => g.rules);
  }
  const star = groups.filter((g) => g.agents.includes("*"));
  return star.length ? star.flatMap((g) => g.rules) : null;
}

/**
 * Parses robots.txt once for one crawler and returns a test for a path with its query string
 * ("/search?q=x"). The longest matching rule wins, and Allow wins a tie.
 */
export function robotsMatcher(body: string, agent: string): (pathAndQuery: string) => boolean {
  const rules: Rule[] | null =
    rulesFor(parseRobots(body), agent)?.map((rule) => ({
      allow: rule.allow,
      pattern: compile(rule.pattern),
      length: rule.pattern.length,
    })) ?? null;
  return (pathAndQuery) => {
    if (!rules) return true;
    let winner: Rule | null = null;
    for (const rule of rules) {
      if (!rule.pattern.test(pathAndQuery)) continue;
      if (!winner || rule.length > winner.length || (rule.length === winner.length && rule.allow)) {
        winner = rule;
      }
    }
    return winner ? winner.allow : true;
  };
}

export function isAllowed(body: string, agent: string, pathAndQuery: string): boolean {
  return robotsMatcher(body, agent)(pathAndQuery);
}

/** True when robots.txt has a group written for this agent by name (not only "*"). */
export function namesAgent(body: string, agent: string): boolean {
  const token = agent.toLowerCase();
  return parseRobots(body).some((group) => group.agents.includes(token));
}

// Robots directives that carry a value after a colon. Anything else followed by a colon at
// the start of an X-Robots-Tag line is a crawler name the line is addressed to.
const VALUED = new Set([
  "max-snippet",
  "max-image-preview",
  "max-video-preview",
  "unavailable_after",
]);

/**
 * The indexing directives that apply to Google for one page, from its robots meta tags and
 * its X-Robots-Tag header lines. A header line addressed to another crawler
 * ("bingbot: noindex") is left out. Directives are lower-cased with spaces removed, so
 * "max-snippet: 0" becomes "max-snippet:0".
 */
export function googleDirectives(metaContents: string[], headerLines: string[]): Set<string> {
  const out = new Set<string>();
  const addAll = (text: string) => {
    for (const part of text.split(",")) {
      const directive = part
        .trim()
        .toLowerCase()
        .replace(/\s*:\s*/, ":");
      if (directive) out.add(directive);
    }
  };
  metaContents.forEach(addAll);
  for (const line of headerLines) {
    const scoped = /^\s*([a-z0-9_-]+)\s*:\s*(.*)$/i.exec(line);
    const name = scoped?.[1]?.toLowerCase() ?? "";
    if (scoped && !VALUED.has(name)) {
      if (name === "googlebot") addAll(scoped[2] ?? "");
    } else {
      addAll(line);
    }
  }
  return out;
}

export const isNoindex = (directives: Set<string>) =>
  directives.has("noindex") || directives.has("none");

export const blocksSnippet = (directives: Set<string>) =>
  directives.has("nosnippet") || directives.has("max-snippet:0");
