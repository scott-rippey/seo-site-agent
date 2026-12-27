# Changelog

## 0.1.15 (2026-12-27)

- New: tell the agent your rankings or traffic dropped, and it works out what kind of drop it is
  before suggesting any change. It checks whether the drop is real, which Google update it lines
  up with, whether Google has reported a penalty or a security problem, and whether something on
  the site broke. Anything confirmed broken is dealt with at once. Only the ranking comparison
  waits for an update to finish.
- The guidance on measuring AI answers now covers the clicks Google added to its AI report in
  December 2026, and the tag it puts on visits from AI answers in the United Kingdom.

## 0.1.14 (2026-12-21)

- Something Google's documentation does not require, such as Organization data, is now reported
  as an optional addition and not as a fault. Its finding is low, says what could be added, and
  its fix begins with the word "Optional." On a real site, "No structured data" had read like
  something broken.
- Batches are ranked by what they do for people finding and using the site, never by how small
  or quick they are.
- A page to write is no longer a batch. It is listed under the batches, with a line saying so
  when that is where the most is to be gained. On a real site, new pages had been called the
  change that mattered most and numbered last.

## 0.1.13 (2026-12-06)

- A problem the agent finds by reading the pages is now a finding like any other, with a code
  and a fix. Before, it could be left as a remark in the report, and nothing carried it into
  the fixes.
- A later audit now goes through the last report's open items one by one. Before, it compared
  only what the scripts had found, so a problem found by reading could be reported as "nothing
  to fix" the next time. On a real site, missing contact links went unmentioned for two audits.

## 0.1.12 (2026-12-06)

- When a newer version has been downloaded and the session you are in is still using the old
  one, the agent now says so at the start and gives the command that loads it
  (`/reload-plugins`), so you do not have to know to do it.
- README: one command per copy box, and how updates reach an open session.

## 0.1.11 (2026-12-06)

- The agent no longer talks about the tool itself (its version, what an update changed, which
  of its rules ran) unless you ask. On a real run it reported on the plugin and offered to test
  it, which is no use to someone who is there for their site.

## 0.1.10 (2026-12-06)

- No new behaviour. Anyone whose copy updated itself while 0.1.9 was still being reviewed got
  an early copy of it. This version puts everyone on the finished one.

## 0.1.9 (2026-12-06)

- The speed test now says when one run's blocking time is far from the others, and the agent
  repeats the test on its own before using the numbers. Both results are kept and reported, so
  a slow run that does not repeat is recorded as unconfirmed, not lost. On a real site one run in three showed
  12 seconds against half a second, because another check was running on the same computer,
  and nothing pointed it out.
- The speed test is run on its own, one page at a time, after the other checks have finished.
- README: turning on automatic updates is now a numbered step of getting started.

## 0.1.8 (2026-12-02)

- Findings, batches and questions are now numbered in the order they are gone through. F1 is
  the most serious finding, B1 the most valuable batch, and the agent takes them 1, 2, 3 with
  no jumps. Before, the codes were given in one order and talked through in another.

## 0.1.7 (2026-12-02)

- The speed test now lists every run's value and the worst run, not only the median, and says
  when the runs fall on different sides of a threshold. On a real site a layout shift that
  happened on some loads and not others was measured, re-tested clean, and wrongly taken as
  fixed. A problem that comes and goes is now reported as one.
- A speed finding counts as fixed only when its cause was found and removed. A better number
  on a re-test with no change to explain it stays open.
- README shortened to the steps needed to start, with tested update steps.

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

From the notes of the first full run on a real site:

- Fixed: a link or sitemap entry that went through a redirect was never reported as fixed. Once
  the site stopped pointing at the old address the audit no longer requested it, so the
  comparison called it "not rechecked". The findings file now records every address the site
  points at and every page it actually read, and the comparison uses both. A sitemap finding
  from a file written by an earlier version still shows as not rechecked the first time.
- The Search Console reader is now proven on a real export. When an export mixes hosts (a
  Domain property covers every subdomain) it gives totals for each host.
- The interview asks about place in a way a service business will not wave away, asks how the
  owner describes what they sell before any page is recommended, and checks the Google Business
  Profile of any business that names the places it serves.
- For Search Console the person looks first, so an existing property is found before any set-up
  step. Every step carries its full link. There is a fallback for when Google's help page will
  not load, a note on being signed in to the wrong Google account, and closing checks so a
  sitemap is submitted even when the property already existed.
- Information-only findings are sorted into questions and notes. A note is not put to the owner
  as a decision.
- A speed measurement worse than "good" becomes a finding with a code and a batch, and is
  measured again after the fix.
- One progress line at each part of the audit.
- A batch that turns out bigger than described stops and says so.
- Set-up handles a `seo/` folder left by another tool, and a project `.gitignore` that already
  ignores `seo/`.
- The project's own rules and the person's direct requests come before the skill's defaults on
  where to write and whether to commit.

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
