# Re-audit

The project already has a `seo/` folder with at least one findings file. This run measures what
changed.

1. Run the audit as in `workflows/audit.md`, parts 1 to 4, writing a new dated findings file. Use
   the same target as last time (live address or built folder) so the two runs compare like with
   like. If the target changed, say so.
2. Compare with the most recent earlier file:

   ```
   node <skill folder>/scripts/diff-findings.mjs seo/findings/<earlier>.json seo/findings/<today>.json
   ```

   It returns `fixed`, `new`, `stillOpen` and `notRechecked`. Report "fixed" only for what the
   script lists as fixed. `notRechecked` means the page was not reached this time, which is not
   the same as fixed.
3. If `seo/strategy.md` exists, go through its checklist and mark each line met, not met, or
   cannot tell, with the evidence.
4. If there are newer exports in `seo/data/`, compare them with the earlier ones: which searches
   and pages gained or lost clicks and impressions. Before putting a change down to the fixes,
   check Google's Search Status Dashboard for ranking updates in the same period, and say if one
   overlaps. Search data lags, and a change in the first weeks proves little.
5. Write the report from `templates/audit-report.md`, with the comparison at the top.
6. Read `seo/decisions.md`. Do not propose batches the person rejected.
7. If the strategy looks out of date (the site's purpose changed, new sections exist, the data
   shows searches the strategy does not cover), ask the two or three interview questions that
   would bring it up to date, and update the file.

Then go to `workflows/changes.md` for anything new or still open.
