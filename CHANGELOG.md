# Changelog

## 0.1.6 (2026-12-02)

- New step: writing a page the strategy says is missing. One page at a time. The agent checks
  what kind of page ranks, asks the owner for what only they know (real cases, their own
  numbers, their views), agrees an outline, and drafts from that material alone. It marks any
  missing fact instead of inventing it, and recommends not writing a page that would have
  nothing first-hand in it. Adding the page is an approved batch, re-checked like any other.
- The playbook now carries what Google says about writing with AI, with sources.
- The strategy step says how to check what ranks, and to write "not checked" when it cannot.
- Re-checks made after a batch are saved in `seo/cache/`, so `seo/findings/` holds one file per
  audit and the next run compares against the right one.

## 0.1.5 (2026-12-02)

- The agent now talks in turns. One subject per message, kept short, ending with one thing to
  answer. After the audit it gives a count and the single most important finding, and offers
  the rest one at a time. Batches are presented, approved and applied one at a time. Findings
  and batches carry short codes so they are easy to refer to.

## 0.1.4 (2026-12-02)

- Search and AI answers (AEO) are covered as one job. `references/ai-search.md` is rebuilt from
  Google's guide to generative AI search and from OpenAI's, Anthropic's and Perplexity's own pages:
  what matters, what to ignore, the controls that keep a page out of AI answers, how to measure
  it, and an answer-readiness review of the pages that matter.
- The audit report has an "AI answers" section.
- The skill now responds to requests about AEO, GEO and AI search visibility.

## 0.1.3 (2026-12-02)

Version 0.1.2 was never tagged or released. Its changes are part of this one.

- `performance` script: a lab speed test of a live page with Lighthouse, three runs, median
  reported and rated against the Core Web Vitals thresholds. Clearly labelled as lab data.
  A page that fails to load is refused, not summarised. Each number says how many runs it came
  from. A redirect is called out with the page that was really measured, and runs that end on
  different pages are never combined. Needs Google Chrome. For the user's own site only.
- README rewritten as numbered steps, with the exact commands to install, run, update and remove.

## 0.1.1 (2026-12-02)

- A strategy playbook, `references/strategy.md`, rebuilt from the original system's knowledge
  base. It keeps what Google documents apart from common practice and leaves out advice Google's
  documentation does not support.
- The strategy step explains the trade-off behind each real choice and gives a recommendation.

## 0.1.0 (2026-12-02)

- First version. One skill, `seo`, with a fixed flow: audit, interview, strategy, changes in
  approved batches, re-audit.
- `audit-site` script: page checks and whole-site checks against a live site or a folder of built
  HTML. `diff-findings` script: compares two audits, and with `--fail-on-new`
  exits with an error when the later one has new findings at or above a severity. `search-data`
  script: reads and compares Search Console CSV exports.
- Folder audits work out the site's real address from its sitemap or home page, or take it from
  `--origin`.
- A competitor crawl obeys robots.txt on every request and refuses to run when robots.txt cannot
  be read.
- Requests to private network addresses are refused for every host except the audited site.
- `templates/github-action.yml`: an optional check a user can add to their own project that fails
  a pull request when it introduces a new high-severity finding.
- A step-by-step walk-through for setting up Google Search Console.
- Knowledge base read from primary sources on 2026-12-02: `facts.md`, `structured-data.md`,
  `ai-search.md`.
