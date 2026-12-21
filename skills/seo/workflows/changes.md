# Changes: batches, approval, edits

Nothing in the project changes until the person approves it. They approve by batch, not line by
line.

## 1. Build the batches

Group the fixes by the `batch` each finding carries, plus any that came from your code reading and
the strategy. Typical batches:

- Addresses and redirects
- Titles and descriptions
- Structured data
- Sitemap and robots
- Internal links
- Content visibility
- Images
- AI crawler access

Fold findings that share a cause into one fix. Keep a batch to changes that belong together, so a
"yes" or "no" makes sense for all of it. Leave out any batch with nothing in it.

A page to write is never a batch. It goes on the strategy's "Write" list and is handled in
section 7, after the fixes, one page at a time.

Skip anything listed in `seo/decisions.md` as rejected, unless the situation has changed since.
If it has, say what changed.

## 2. Rank them

Order the batches by what they are worth, most valuable first, and number them in that order:
B1 is the most valuable, B2 the next. What a batch is worth is how much it does for people
finding and using the site: a batch that removes something stopping pages from being found or
used comes before one that improves how a page is shown, and that comes before an optional
addition. Between two of the same kind, the one that touches more pages, or the more important
page, comes first. Size and speed do not come into it: a large batch can be B1, and a
one-line batch can be last. If you have said anywhere that one fix matters most, that
fix is B1. This covers only what can be a batch. A page to write may be worth more than B1:
it still is not a batch, it stays on the "Write" list, and the line under the batches says so. Batch codes belong to the audit, like finding codes: each
audit's batches number from B1. If you come back to the same audit in a later session, with no
new audit in between, read that audit's heading in `seo/decisions.md` first. Batches already
recorded there keep their codes, and any batch you add takes the next free number. One code
never means two different batches under one audit. For each, state:

- **What it fixes**, in one plain sentence.
- **Why it matters**: what goes wrong today because of it.
- **Size**: how many files, and whether it is mechanical or needs the person's judgment.
- **Risk**: what could break, if anything. Changing page addresses is the risky kind. Say so.

Do not attach a traffic or ranking number to a batch. You do not have one.

## 3. Ask

Take the batches one at a time, in number order: B1, B2, B3. Never show them all at once, and
never skip ahead or go back.

First say how many batches there are, in one line. Then, for each batch, one short message:

- its code and name ("B1, addresses")
- what it fixes, in one sentence
- why it matters, in one sentence
- how big it is and whether anything could break
- one question: apply it, skip it, or hear more?

Then wait. Use the question tool if you have one. Otherwise ask in plain text.

If a batch needs a decision before it can be made (which form of an address to keep, what a title
should say), ask that first, on its own, with your recommendation. Then ask about the batch.

When they approve a batch, apply it and re-check it (section 4) before you bring up the next one.
Tell them the result in a line or two, then move to the next batch. When they skip or reject
one, ask for the reason in a few words if they did not give it, record it, and move on.

Wording you write for the site (titles, descriptions, headings, page copy, structured data
values) is a draft. Mark it "check this" and never state facts about the business that you did not
get from the site or the person.

## 4. Apply the approved batches

- Edit only what the approved batch covers. If doing it properly turns out to need more than
  you described (more files, a moved piece of content, a new file), stop and say so in one
  message before going further. The approval was for what you described.
- Do not write a claim into a code comment or a doc until you have checked it.
- One batch at a time, as each is approved. After each, re-run the script and confirm the
  findings it targeted are gone and nothing new appeared. Write these re-checks to
  `seo/cache/recheck-<date>-<batch>.json`, never to `seo/findings/`. That folder holds one file
  per audit, and the next run compares against it. A re-check saved there would become the
  starting point, and the next run would show nothing as fixed. If the site has to be rebuilt for that, rebuild it. If the fix
  only shows on the live site after a deploy, say so and do not claim it as fixed.
  Redirect findings are the usual case: a re-check against a folder of built files cannot see
  redirects, so the comparison lists them as not rechecked. That is expected, not a failure.
  They are confirmed by an audit of the live site after the deploy.
- If a batch targeted a speed finding, run `performance.mjs` on that page again once the change
  is live, and report the before and after. Until then it is unconfirmed.
- A speed finding is fixed when its cause was found and removed, and the measurement then
  agrees. A better number on a re-test, with no change that explains it, is not a fix: lab
  measurements vary from run to run, and a problem that depends on timing comes and goes. Say
  "measured better, cause not found" and keep the finding open.
- Run the project's own checks (typecheck, lint, tests, build) if it has them.
- Do not commit, push or deploy. Tell the person what changed and leave that to them.
- Never create pages in bulk.

## 5. Record the decisions

Append to `seo/decisions.md` under a heading with the date of the audit the codes come from,
since each audit numbers from F1 and B1: each batch by code and name, approved or rejected, and the reason the
person gave for a rejection. A rejected batch is not raised again on the next audit.

## 6. Offer the guard, once

If the project is on GitHub and has a build command, offer to add a check that runs on every
pull request and fails when a change adds a new high-severity problem. It is
`templates/github-action.yml`. It is a file in their repository like any other change, so it
needs their approval. Two values at the top of the file, `BUILD_COMMAND` and `BUILD_DIR`, must be
set to their build command and the folder it writes to. Nothing else in it needs editing. If they decline, record that in `seo/decisions.md` and do not offer again.

Then close with one short message: which batches were applied, what was verified, what still
needs a deploy to confirm, and that running the skill again later will show what moved. A few
lines. The detail is in `seo/decisions.md` and the report.

## 7. Pages to write

If the strategy's "Write" list has a page in it that `seo/decisions.md` does not mark as
rejected, end that closing message with one question: work on the first of them now? Name the
page. On a yes, go to `workflows/new-page.md`. On a no, leave it. It is offered again on the
next run, once.
