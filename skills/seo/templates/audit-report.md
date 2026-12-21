# SEO audit: <site name>

Date: <date>
Checked: <live address, or built folder, and the code>
Pages checked: <count>

## In plain words

<One short page a non-developer can read. What is working. The three or four problems that matter
most, each in a sentence, with what it costs the site today. No jargon without a plain
explanation. No score.>

## Since the last audit

<Only on a re-audit. Two counts, kept apart.

From the scripts: fixed, new, still open, not re-checked, with the notable items.

From the last report's reading: each item it found by reading, each "needs work" grade, each
strategy line not met, and anything it noted without a code. One line each: fixed, still open,
rejected, no longer applies, or not re-checked, with the evidence. Every one still open is in
Findings below.>

## Against the strategy

<Only when seo/strategy.md exists. Each checklist line: met, not met, or cannot tell, with
evidence.>

## Findings

One entry per cause, not per page. Sorted most serious first, then numbered in that order, so
F1 is the most important and the codes run F1, F2, F3 down the page with none skipped. Every
report numbers from F1. On a re-audit, a finding that was in the last report shows its old code
and that report's date in brackets after the title.

### F1. <Finding title> <(F3 in the audit of <date>), or (noted without a code in the audit of <date>), on a re-audit only>

- Severity: <high, medium, low>
- Pages affected: <list or count>
- Evidence: <the value found, the address, or the script's finding key>
- Where it comes from: <file path and line>
- What to change: <the fix, specific to this codebase. Begin with "Optional." when the search
  engine's documentation does not require the thing, and say what having it would bring>
- Source: <the rule in references/facts.md, with its address. For a finding from reading: the
  question in references/judgment.md or the strategy line, and the words "a judgment, not a
  rule from Google's documentation">

## Notes and questions

<Every finding the script marks `info`. These are not faults. Never relabel one as a
low-severity fault. Sort each into one of two kinds, in plain words with no search jargon:

**Questions**, where the owner's answer changes what happens: a page kept out of search, a
blocked AI crawler. State what was found and ask whether it is intended.

**Notes**, where there is nothing to decide: markup for a search feature that no longer exists
and does no harm. Say what it is, that nothing needs doing, and stop. Do not put a note to the
owner as a question.>

## Judgment

<Grades from references/judgment.md, with "unknown" where it applies. Each with its reason.
Each "needs work" names the finding that carries it, by code. No problem appears here only.>

## AI answers

<Whether AI assistants can reach and use the site. Which AI crawlers robots.txt allows and
blocks, sorted into search, training and user-request, and what each choice means. Any page that
blocks its own snippet. Any content that needs JavaScript. The answer-readiness grades for the
pages that matter. State plainly that being cited in AI answers rests on the same things as
ranking in search.>

## Not checked

<Everything from the script's notRun list, plus anything else skipped and why.>

## Proposed batches

<Ranked by what each is worth to the site, most valuable first, so B1 is the one that matters
most. Not ranked by size or by how quick it is. For each: what it fixes, why it matters, size,
risk. Nothing has been changed.

If a finding's fix is a page to write, it is not a batch. List it under the batches in one line:
"Pages to write, after the fixes: <finding codes>." If that is where the most is to be gained,
say so in that line, so last place is not read as least important.>
