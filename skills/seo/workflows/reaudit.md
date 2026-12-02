# Re-audit

The project already has a `seo/` folder with at least one findings file. This run measures what
changed.

1. Run the audit as in `workflows/audit.md`, parts 1 to 4, writing a new dated findings file.
   If one already exists for today, add a number: `2026-01-31-2.json`. Use
   the same target as last time (live address or built folder) so the two runs compare like with
   like. If the target changed, say so.
2. Compare with the most recent earlier audit in `seo/findings/`. If that folder holds several
   files for one date with extra words in their names (`-after`, `-final`, `-live`), an older
   version of this skill saved its re-checks there. Use the plain dated file for that date: it
   is the audit.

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
3. If `seo/strategy.md` exists, go through its checklist and mark each line met, not met, or
   cannot tell, with the evidence.
4. If there are newer exports in `seo/data/`, compare them with the earlier ones of the same
   kind (queries with queries, pages with pages):

   ```
   node <skill folder>/scripts/search-data.mjs seo/data/<earlier>.csv seo/data/<later>.csv
   ```

   It lists each search or page with its clicks, impressions and position in both periods,
   largest change first. The two exports must cover periods of the same length. Before putting a change down to the fixes,
   check Google's Search Status Dashboard for ranking updates in the same period, and say if one
   overlaps. Search data lags, and a change in the first weeks proves little.
5. Write the report from `templates/audit-report.md`, with the comparison at the top.
6. Read `seo/decisions.md`. Do not propose batches the person rejected.
7. If the strategy looks out of date (the site's purpose changed, new sections exist, the data
   shows searches the strategy does not cover), ask the two or three interview questions that
   would bring it up to date, and update the file.

Report to the person in one short message: how many were fixed, how many are new, how many are
still open, and the one that matters most. Offer the rest one at a time. Then go to
`workflows/changes.md` for anything new or still open. When nothing is, and the strategy's
"Write" list still has a page in it, offer the first one as in part 7 of that file.
