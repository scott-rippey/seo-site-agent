interface Rule {
  allow: boolean;
  pattern: string;
}

interface Group {
  agents: string[];
  rules: Rule[];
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

function matches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith("$");
  const source = (anchored ? pattern.slice(0, -1) : pattern)
    .split("*")
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${source}${anchored ? "$" : ""}`).test(path);
}

/** Which group applies: the most specific agent name contained in the crawler's token, else "*". */
function groupFor(groups: Group[], agent: string): Rule[] | null {
  const token = agent.toLowerCase().split("/")[0] ?? "";
  let best: { length: number; rules: Rule[] } | null = null;
  for (const group of groups) {
    for (const name of group.agents) {
      if (name !== "*" && token.includes(name) && (!best || name.length > best.length)) {
        best = { length: name.length, rules: [] };
      }
    }
  }
  if (best) {
    const length = best.length;
    // Groups naming the same agent are combined.
    return groups
      .filter((g) => g.agents.some((n) => n !== "*" && n.length === length && token.includes(n)))
      .flatMap((g) => g.rules);
  }
  const star = groups.filter((g) => g.agents.includes("*"));
  return star.length ? star.flatMap((g) => g.rules) : null;
}

export function isAllowed(body: string, agent: string, path: string): boolean {
  const rules = groupFor(parseRobots(body), agent);
  if (!rules) return true;
  let winner: Rule | null = null;
  for (const rule of rules) {
    if (!matches(rule.pattern, path)) continue;
    if (
      !winner ||
      rule.pattern.length > winner.pattern.length ||
      (rule.pattern.length === winner.pattern.length && rule.allow)
    ) {
      winner = rule;
    }
  }
  return winner ? winner.allow : true;
}

/** True when robots.txt has a group written for this agent by name (not only "*"). */
export function namesAgent(body: string, agent: string): boolean {
  const token = agent.toLowerCase();
  return parseRobots(body).some((group) => group.agents.includes(token));
}
