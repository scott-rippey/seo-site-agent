# Research pass

Run this to bring the tool's SEO knowledge up to date. It was first run on 2026-12-02. Run it
again every few months, or when the monthly freshness check reports that a source page changed.

Open this repository in Claude Code and say: "Run the research pass in maintenance/research-pass.md."

## Ground rules for every thread

- Primary sources only: Google Search Central (developers.google.com/search), web.dev, the HTML
  standard, and each AI vendor's own crawler page. No SEO blogs, no vendor marketing.
- Fetch every page on the day. Nothing from memory.
- Each fact gets a verdict (verified, contradicted, could not verify), the source address and a
  short word-for-word quote.
- "Could not verify" is an acceptable answer. A wrong "verified" is not.
- Spot-check a handful of the results against the live pages before changing anything.

## Thread 1. Fact check

Re-verify every row of `skills/seo/references/facts.md` and `skills/seo/references/ai-search.md`
against its listed source. Then read the Search Central changelog
(https://developers.google.com/search/updates) from the "Checked" date in `facts.md` to today and
list anything that adds, changes or retires a rule.

For AI crawlers, re-read each vendor page and list every token it names, what it is for, and
whether the vendor says it follows robots.txt.

Update: `facts.md`, `ai-search.md`, `src/lib/ai-crawlers.ts`. Change the "Checked" date.

## Thread 2. Coverage

Read Google's technical requirements, Search Essentials, spam policies, crawling and indexing
documentation, JavaScript SEO basics, and the page experience documentation. List everything a
script or a code review can check, with how strongly Google words it (requirement, recommendation,
note). Compare with the rules in `src/lib/checks.ts`.

Report two lists: checks worth adding, and existing checks that Google's documentation does not
support as a problem.

Update: `src/lib/checks.ts` and its tests. Every new check needs a planted defect and a trap in
`tests/fixtures/site`.

## Thread 3. Structured data

Read the search gallery
(https://developers.google.com/search/docs/appearance/structured-data/search-gallery) and each
feature page. Record the supported features, their required properties, and every feature that
has been removed or carries a deprecation notice, with dates.

Update: `skills/seo/references/structured-data.md`, `src/lib/structured-data.ts`.

## After the threads

1. Run the whole gate in the Pipeline section of `.claude/CLAUDE.md`. Every step, not a subset.
2. Run the built script against a real site and read the findings for anything that looks wrong.
3. Release it by following the Releasing section of `.claude/CLAUDE.md`, which names every file
   whose version has to change. Say in `CHANGELOG.md` what changed in the knowledge base.
