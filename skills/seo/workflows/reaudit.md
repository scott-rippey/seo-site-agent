# Re-audit

The project already has a `seo/` folder with at least one findings file. This run measures what
changed.

1. Run the audit as in `workflows/audit.md`, parts 1 to 4, writing a new dated findings file.
   If one already exists for today, add a number: `2026-01-31-2.json`, then `-3`. Use
   the same target as last time (live address or built folder) so the two runs compare like with
   like. If the target changed, say so.
2. Compare with the most recent earlier audit in `seo/findings/`. Work out which that is from
   the names, not from the order a file listing shows them in:
   - The latest date wins.
   - Within one date, the plain file (`2026-01-31.json`) is the first audit and a numbered file
     (`-2`, `-3`) is a later one. The highest number is the latest.
   - A file with a word after the date (`-after`, `-final`, `-live`) is not an audit. An older
     version of this skill saved its re-checks there. Ignore those files.

   ```
   node <skill folder>/scripts/diff-findings.mjs seo/findings/<earlier>.json seo/findings/<today>.json
   ```

   It returns `fixed`, `new`, `stillOpen` and `notRechecked`. Report "fixed" only for what the
   script lists as fixed. `notRechecked` means this run did not look: the page was not reached, the
   crawl stopped early, or the check needs a live site and this run used a folder. That is not
   the same as fixed. If the script says the earlier findings file was written by an older
   version, it cannot be compared. Do not run the audit twice and compare the results, since
   both would describe today's code. Use today's audit as the new starting point, and tell the
   person this run has no before-and-after comparison.
3. **Go through the last report.** The script comparison covers only what the scripts found.
   What was found by reading is carried forward here, by you, or it is lost. Open the most
   recent earlier report in `seo/audits/` (pick it by the same naming rules as in step 2) and
   list every item in it that the comparison did not cover:
   - each finding that came from reading, not from a script rule
   - each "needs work" grade in its Judgment and AI answers sections
   - each strategy line it marked not met
   - any problem it mentions anywhere else without a code, in whatever section

   Check each one today, against the page and the code, and record the evidence. Each gets
   one outcome: **fixed** (say what changed), **still open**, **rejected** (it is in
   `seo/decisions.md`), or **no longer applies** (say why). An item you did not check is "not
   re-checked", never fixed.

   Every item still open is a finding in this audit, with a code and a batch. After its title
   put its old code and date, or, if the last report gave it no code, "(noted without a code
   in the audit of <date>)". Then do the reading in part 3 of `workflows/audit.md` afresh as
   well: this step carries the old items forward, it does not replace looking again.

   **One problem, one finding.** When the fresh reading, or the strategy checklist in step 4,
   turns up a problem that is already on the carried list, it is the same finding. Merge them:
   one entry, one code, one batch, keeping the note of its old code and date. Never list a
   problem twice.

   **How far back to go.** A report written by this version has a "From the last report's
   reading" list in its "Since the last audit" section, which accounts for everything before
   it. Reports written by older versions do not, and may have dropped items. So if the last
   report has no such list, take the report before it as well, and keep going back, newest
   first, until you reach a report that has the list or the first audit. Collect the four
   kinds of item from every report you passed, and treat an item that appears in several as
   one. A problem an earlier run dropped is still a problem.
4. If `seo/strategy.md` exists, go through its checklist and mark each line met, not met, or
   cannot tell, with the evidence. A line that is not met is a finding, merged with the
   carried one if step 3 already has it.
5. If there are newer exports in `seo/data/`, compare them with the earlier ones of the same
   kind (queries with queries, pages with pages):

   ```
   node <skill folder>/scripts/search-data.mjs seo/data/<earlier>.csv seo/data/<later>.csv
   ```

   It lists each search or page with its clicks, impressions and position in both periods,
   largest change first. The two exports must cover periods of the same length. Before putting a change down to the fixes,
   check Google's Search Status Dashboard for ranking updates in the same period, and say if one
   overlaps. Search data lags, and a change in the first weeks proves little. If clicks or
   positions fell clearly, tell the person and offer `workflows/traffic-drop.md`.
6. Write the report from `templates/audit-report.md`, with the comparison at the top. It
   gives the script comparison and the items from step 3 as two separate counts.
7. Read `seo/decisions.md`. Do not propose batches the person rejected. Match them by what
   they were, not by code: this audit numbers its findings and batches from F1 and B1 again.
8. If the strategy looks out of date (the site's purpose changed, new sections exist, the data
   shows searches the strategy does not cover), ask the two or three interview questions that
   would bring it up to date, and update the file.

Report to the person in one short message: how many were fixed, how many are new, how many are
still open, and the one that matters most. The counts cover both kinds, what the scripts found
and what was found by reading. Never say there is nothing to fix while an item from step 3 is
still open. Offer the rest one at a time. Then go to
`workflows/changes.md` for anything new or still open. When nothing is, and the strategy's
"Write" list still has a page in it, offer the first one as in part 7 of that file.
