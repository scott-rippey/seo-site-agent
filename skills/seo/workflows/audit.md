# Audit

The audit has five parts, in this order. Do not write the report until part 5.

The audit takes a while and the person sees nothing until it ends. At the start of each part,
send one line saying which part you are on, such as "Checks done. Now finding the causes in the
code." One line, no findings yet.

## 1. Scripted checks

Run the script against the best target available. Use today's date in the file name.

Live site:

```
node <skill folder>/scripts/audit-site.mjs --url https://example.com --out seo/findings/2026-01-31.json
```

Not live, but there is a folder of built HTML (build the site first if the project has a build
command and the folder is missing or stale):

```
node <skill folder>/scripts/audit-site.mjs --dir build/client --out seo/findings/2026-01-31.json
```

If both exist, run the live one. It sees redirects and status codes, which a folder cannot show.

For a folder, the script works out the site's real address from its sitemap or its home page's
canonical tag, so that the full addresses written in the pages match the files. The first line it
prints says which address it used. If that is wrong, or it fell back to `http://site.local`,
run it again with `--origin https://the-real-address`.

The output has `findings`, `pagesChecked`, `notRun` and `rulesNotRun`. Each finding has a `rule`,
a `severity` (`high`, `medium`, `low`, or `info`), a `batch`, and `evidence`. An `info` finding is
not a fault. It goes in the report's "Notes and questions" section. Ask the owner about it only when their answer would change what happens next. Otherwise it is a note, in plain words. Read the whole file. Do not re-derive these checks by hand, and do not
drop a finding because it looks minor.

If the script stops at its page limit (`truncated: true`), say so in the report and offer to
re-run with a higher `--max-pages`.

### Performance, when the site is live

The audit script does not measure speed. If the site is live, measure the home page and one or
two of the pages that matter most. Run this on the user's own site only, never on a competitor's:
it opens the address in a real browser.

```
node <skill folder>/scripts/performance.mjs --url https://example.com/ --out seo/cache/performance-home.json
```

It runs Google's Lighthouse three times in headless Chrome and gives, for each measure, the
median, every run's value and the worst run: largest contentful paint and cumulative layout
shift, each rated against the thresholds in `references/facts.md`, and total blocking time,
which has no rating. The first run downloads Lighthouse, which takes a minute.

Run it on its own. Wait for the audit script to finish first, and measure one page at a time,
with no other command running. A busy computer makes the page look slow.

Say what this is when you report it: a lab test from this machine, not what real visitors
experienced. Google ranks on real-visitor data. A lab result is good for spotting a problem and
for comparing before and after a change. It is not a pass or fail from Google.

If the result has `redirected: true`, the numbers are for `measuredUrl`, not the address you
asked for. Check that it is the page you meant before reporting them. Each metric has `runsUsed`:
if it is lower than `runs`, say so.

Read `unstable` first. If it has a line, the runs fell on different sides of a threshold: the
page was fine on some loads and not on others. That is a real problem that the median hides.
Treat the worst run as the measurement, say that it happens on some loads, and look in part 2
for a cause that depends on timing: something sized or placed by JavaScript after the page
first appears, a late-loading font or image, a banner that arrives after the content.

Then read `rerun`. If it has a line, one run was far from the others on a measure that mostly
reflects how busy this computer was. Run the test on that page once more, on its own, writing
to a file named after the first one with `-repeat` added (`performance-home.json` gives
`performance-home-repeat.json`), so the first result is kept. Do this without asking: it
changes nothing and takes two minutes. Never drop the first result. Both go in the report's
"Notes and questions", with every run's value.

Judge the repeat by its values, not by whether it has a `rerun` line of its own. Three slow
runs agree with each other and raise no line. Set each run of the repeat beside the first
test's slow run and its fast runs:

- If any run of the repeat is nearer the slow run than the fast ones, the slowness came back.
  Say the page is slow to respond, on how many of the loads counted across both tests, give
  the worst value, and look in part 2 for what blocks the page while it starts.
- If every run of the repeat is near the fast ones, say how many loads were slow out of how
  many across both tests, and that it is unconfirmed: most likely this computer, possibly the
  page. Do not call it fixed and do not call it nothing.

The rated measures, when a repeat was made:

- Largest contentful paint is a speed measure, so a busy computer can explain a bad value.
  If any run of the repeat rates worse than "good", the finding stands as it is, with the worst
  value from both tests. If none does, keep it as a finding but say what it is: slow on so
  many loads out of so many across both tests, cause unconfirmed, possibly this computer. It
  gets no batch until part 2 finds a cause in the code. Never present it as a settled fault of
  the page, and never drop it.
- Cumulative layout shift is not a speed measure, and a busy computer does not explain it. A
  layout shift result or `unstable` line in either test stands, as happening on some loads.

Do not ask the person about a measurement you have not repeated.

When you mention the speed test to the person for the first time, say what it is in one
sentence: you loaded the page three times in a browser set up like a phone and timed it.

A metric the script rates worse than "good", in its median or its worst run, is a finding like any other. Give it a code in the
report (F-number), the page, the measured value, the threshold, and a batch (`performance`),
and find its cause in part 2. Without that, nothing carries it into the fixes. If the cause is
something the owner has said stays (an animation, a 3D scene), record that in the report and do
not propose a batch.

If it prints "Performance not measured", put that in the report's "Not checked" section with the
reason, and carry on. Never estimate these numbers.

## 2. Find the cause in the code

A finding says what is wrong on the page. The fix lives in the code. For each rule that fired,
find where the value comes from and record the file and line. Use `references/frameworks.md` to
know where to look.

Group findings that share one cause. Seven pages with a canonical that redirects are usually one
line in one helper, and that is one fix, not seven.

Also read the code for what a page fetch cannot show:

- Is the sitemap written by hand or generated at build time? Compare its dates with the git
  history of the pages they describe.
- Are titles and descriptions set per page, or inherited from one default?
- Are there routes that exist in the code but that no page links to and the sitemap omits?
- Is anything set to `noindex`, or blocked, by an environment check that could fire in production?

Fetch the framework's own documentation for the version in the project before you say how
something should be done in it. `references/frameworks.md` has the addresses.

## 3. Judgment

Grade what scripts cannot, using `references/judgment.md`. It covers whether each page's title and
heading say what the page is about, whether the content answers what a searcher would want,
whether it shows first-hand knowledge, and whether pages compete with each other for the same
search. "Unknown" is an allowed grade. Use it when you cannot tell.

Include the "Answer readiness" questions from `references/ai-search.md` for the same pages.
Search results and AI answers draw on the same pages for the same reasons, so report them
together. Never recommend anything `ai-search.md` lists under "What Google says to ignore".

Fit the audit to the kind of site. Work out which it is (a store, a local business, a blog or
content site, a software product, a portfolio or service site) and apply the matching section of
`references/judgment.md`.

**A problem found by reading is a finding like any other.** Every grade of "needs work", and
every line of the strategy's checklist that is not met, goes into the report's Findings with a
code, its evidence, where it comes from in the code, and what to change, and it gets a batch.
The one kind that gets no batch is a finding whose fix is a page to write: mark it "a page to
write", because pages are written one at a time after the fixes, in `workflows/new-page.md`.
The Judgment section holds the grades and names the finding that carries each one. Never leave
a problem as a remark in a paragraph: a remark has no code, so nothing carries it into the
fixes or into the next audit, and it is lost.

Give such a finding the severity its cost to the site's purpose warrants, and never "high"
unless it stops people finding or using the page. In its Source line say what it rests on: the
question in `references/judgment.md`, or the line of the strategy. It is your judgment, not a
rule from Google's documentation, and the report says so. "Unknown" is not a finding.

**Something the documentation does not require is an addition, not a fault.** When the thing
you would recommend is one the search engine's own documentation calls optional, or lists with
no required properties (Organization data is one, see `references/structured-data.md`), the
finding is low, its title says what could be added and not what is "missing" or "broken", and
its "What to change" line begins with the word "Optional." and says what having it would
bring, in the documentation's own terms. Say the same when you talk about it: the site works
without it. Presenting an optional addition as a fault is the mistake this tool must not make.

## 4. Verify

Before writing anything, go through every finding and every recommendation you intend to make:

- Open the evidence again. Does it still say what you think it says?
- Is the thing you are about to recommend already in place? If yes, drop it.
- Is it something `references/facts.md` marks as retired or as having no effect? If yes, drop it,
  or say plainly that it is harmless and not worth doing.
- Could this be a deliberate choice (a blocked crawler, a page left out of the sitemap)? Then
  report it as a question, not a fault.

Recommending a fix for something that is not broken is the most damaging mistake an audit can
make. When unsure, say you are unsure.

## 5. Report

Write one file, `seo/audits/<date>.md`, from `templates/audit-report.md`. One report per run.

Findings from the scripts and findings from reading go in one list. Before you number
anything, sort the findings: high severity first, then medium, then low, and
within a level the one that affects the most pages or the most important page first. Number
them F1, F2, F3 in that order. The report lists them in that order, and you talk through them
in that order. F1 is always the most important one.

Every audit numbers its own findings from F1. A re-audit does not carry codes over: it sorts
what is open today, old and new together, and numbers that list from F1 with no gaps. For a
finding that was in the last report, add its old code and that report's date in brackets after
the title, "(F3 in the audit of 2026-01-31)", so the two reports can be matched. The script's
`key` is what identifies a finding across audits, not its F-code.

Then tell the person, in one short message and nothing more:

1. How the site is doing overall, in one or two sentences.
2. How many problems you found, as a count: "8 things, 2 of them serious."
3. The single most important one, in a sentence or two: what it is and what it costs them.
4. Where the full report is.
5. One question: do they want to hear the others one at a time, or go straight on to your
   questions about the site?

Five short lines at most. Do not list the other findings. Do not paste the report. Do not
describe the batches yet. Do not list what was not checked: that is in the report. Do not
describe the files you created beyond naming the report.

If they want to hear the findings, give one per message, in number order (F1, then F2, then F3,
which is most serious first because of how they were numbered), each with its code:
what it is, why it matters, in plain words, and how many are left. Wait after each. They can stop
at any point and move on.

Go to `workflows/interview.md`.
