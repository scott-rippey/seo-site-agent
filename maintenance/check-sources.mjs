// Fetches every source address named in the reference files and reports the ones that no
// longer load or that now redirect somewhere else. Google retires a feature page by
// redirecting it to its changelog, so a redirect is the signal that a fact may be out of date.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = "skills/seo/references";
const urls = new Set();
for (const file of readdirSync(dir).filter((name) => name.endsWith(".md"))) {
  for (const match of readFileSync(join(dir, file), "utf8").matchAll(/https?:\/\/[^\s|)`]+/g)) {
    // Placeholders such as https://example.com/<name> are examples, not sources.
    const url = match[0].replace(/[.,]$/, "");
    if (!/[<>]|example\.|\.example/.test(url)) urls.add(url);
  }
}

const problems = [];
for (const url of urls) {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; source-link-check)" },
      signal: AbortSignal.timeout(30_000),
    });
    await response.body?.cancel();
    const from = new URL(url);
    const to = new URL(response.url);
    const same = (path) => path.replace(/\/$/, "");
    if (!response.ok) problems.push(`${response.status}  ${url}`);
    else if (from.host !== to.host || same(from.pathname) !== same(to.pathname)) {
      problems.push(`moved  ${url}\n       now ${response.url}`);
    }
  } catch (error) {
    problems.push(`failed ${url} (${error.message})`);
  }
}

console.log(`${urls.size} source addresses checked, ${problems.length} need a look.`);
if (problems.length) {
  console.log(problems.join("\n"));
  process.exit(1);
}
