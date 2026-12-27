# Rankings or traffic dropped

Run this when the person says their rankings, clicks or traffic fell, or asks whether a Google
update hit them. It works out whether the drop is real and what kind it is, before anything is
changed. It can run before, after or without an audit.

What **Google says** here is from
https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops and
https://developers.google.com/search/docs/ranking/core-updates, read 2026-12-27. Lines marked
**Practice** are advice, not Google's.

## Rules for this step

- **Never name a cause you have not shown.** A drop during an update is a coincidence in time
  until the pages and dates support it. "I can't tell from this" is an allowed answer.
- **Never say Google penalised the site** unless the Manual actions report shows an action.
- **Never promise a recovery or a date.**
- **No guesses at a fix.** Fix what is confirmed broken. Do not change things to see what
  happens: Google warns against "quick fix" changes, "like removing some page element because you
  heard it was bad for SEO".
- One question or step per message, as everywhere. Give the full link with each step.

## 1. What did they see, and where?

Ask one question: where did they see the drop, and roughly when did it start? What they saw decides
what comes next:

- **Search Console.** Go on.
- **A rank tracker or an SEO tool.** **Practice.** Those tools look rankings up with automated
  searches and can be wrong. Search Console holds Google's own record of the site. Say that the
  first job is to see whether Search Console shows the same drop.
- **Their analytics, or fewer sales or enquiries.** Those count what happened after the click, and
  Search Console counts the click. Compare the two: a difference between them is a clue about
  where people are being lost, not proof that nothing is wrong.

If they have no Search Console, say plainly that a ranking cause cannot be settled without it. Do
part 2 and steps 1 and 2 of part 3, which need no data, and offer to set it up with
`references/search-console.md`.

## 2. Line up the dates

Do this yourself, without asking.

1. Read Google's list of ranking updates:
   https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history. Open each entry near
   the drop. Google sometimes announces an update before releasing it, and the date in the list
   can then be the announcement. The release date is in the entry's own text.
2. Read Google's list of reporting errors: https://support.google.com/webmasters/answer/6211453. An
   error there can look like a drop when nothing happened to the site.
3. Look at what changed on the site: the git history from a few weeks before the drop until now,
   and `seo/decisions.md` for batches applied by this tool. Include this tool's own changes, and
   say so plainly if one lines up. Look hardest at changed addresses, redirects, `robots.txt`,
   `noindex`, canonical tags, titles, and removed pages.

**An update that is still rolling out delays only the comparison in part 4.** Google says to confirm that it has
finished, then wait "at least a full week" before analysing rankings. Part 3 never
waits, and neither does fixing what it finds.

## 3. Check for what cannot wait

Always do this, on every drop, whatever part 2 showed.

1. **Technical check.** Run the audit script on the live site, as in part 1 of
   `workflows/audit.md`. Write to `seo/cache/drop-<date>.json`, never to `seo/findings/`: this is
   not an audit. Then look only at what can take pages out of search or stop a visitor who arrives:
   pages that do not load, `noindex`, `robots.txt` blocks, canonical tags that point elsewhere,
   redirects, and content missing from the HTML. If there is an earlier findings file, compare
   with it.
2. **What happens after the click**, when what fell was visits, sales or enquiries. Take the pages
   people arrive on and look at each as a visitor would: does it load, does a redirect send them
   elsewhere, does the form, the checkout or the phone link work, is the analytics tag still on the
   page and firing? **Never submit anything on a live site**: no form, order, payment, booking or
   sign-up. Load the page and read the code behind it, and stop there. If only a real submission
   would settle it, ask the person to make one, or to approve a run in the checkout's own test
   mode. Check the git history for changes to any of these. Steady clicks in Search
   Console do not clear the site: they mean people still choose it in Google and are lost afterwards.
3. **Manual actions.** Ask them to open https://search.google.com/search-console/manual-actions
   and tell you what it says.
4. **Security issues.** Then https://search.google.com/search-console/security-issues, the same way.

Steps 1 and 2 are yours to do. Steps 3 and 4 are the person's, one message each. **Act on anything confirmed here now**: go to part 7,
report it, and offer the batch. Do not hold it for the numbers or for an update to finish. It may
not be the whole cause, so come back to part 4 afterwards.

## 4. Get the numbers

Walk them through this in Search Console, one step per message. Step 1 can be done at any time. If
an update is still rolling out, or finished less than a full week ago, stop after step 1: tell the
person the earliest date worth comparing and go to part 7 with what you have.

1. **Is the drop there?** Open https://search.google.com/search-console, then the Performance
   report for search results, and set the date to the last 16 months. Ask whether the drop shows,
   and whether the same dip shows a year earlier. A yearly dip is seasonal.
2. **Two exports.** One for the week before the update started, one for a full week after it
   finished. When updates ran one after another, use the week before the first started and a week
   after the last finished, and say that the data cannot separate them. With no update, use equal
   periods either side of the drop. **Practice.** Cover the same days of the week, use longer equal
   periods when the site gets few clicks, and remember that holidays lower clicks for many sites
   whatever their rankings do.

Save the exports in `seo/data/<date>/`, in a folder for each period, and compare the queries
files, then the pages files:

```
node <skill folder>/scripts/search-data.mjs "seo/data/<date>/before/Queries.csv" "seo/data/<date>/after/Queries.csv"
```

## 5. Work out which kind it is

More than one of these can be true at once. Go through the first table completely before the
second: a cause in the second never cancels one in the first.

**Something is wrong and needs acting on.**

| What the evidence shows | What it is | What to do |
| --- | --- | --- |
| A manual action or a security issue | What the report says it is | Work from the report's own wording and Google's page for it. This comes before everything else. |
| Pages that should be found are blocked, failing or missing | A technical fault | A finding and a batch, whether or not it explains the whole drop. Say whether it started when the drop did, or that the date is not known. |
| Addresses changed | A site move | Check the redirects and fix any that are wrong. Google says a medium-sized site can take a few weeks to be processed. |
| Search clicks steady, visits or sales down | People are lost after the click | What step 2 of part 3 found: a page fault, a redirect, a broken form, or the tracking. If all of them hold up, look at the site's other sources of visits. |

**It explains the drop, or part of it.**

| What the evidence shows | What it is | What to do |
| --- | --- | --- |
| A reporting error that names the same report, measure and dates as the drop | A reporting error | Nothing for the days it covers. An error in a different report, or on other dates, explains nothing. |
| Search Console shows no drop, and only a rank tracker does | Most likely the tracker | Nothing on the site. |
| The same dip last year, or Google Trends shows interest in the searches falling | Demand | Nothing is broken. |
| Impressions steady, clicks down | People see the site and choose it less | Google says to look at the title and snippet, or at a richer result from someone else. |
| A small drop, "from position 2 to 4" | Normal movement | Google says "there's no need to take drastic action" and to avoid changing content that performs well. |
| A large, lasting drop, "from position 4 to 29", across many searches | Google's systems now rate the site lower against others | Part 6. |

Those two pairs of positions are Google's examples, not limits. For anything between them, use
judgment and say that is what it is.

A drop that lines up with a **spam update** and has no other cause means reading Google's spam
policies against the site as it is:
https://developers.google.com/search/docs/essentials/spam-policies. Ask about pages made in bulk,
pages that differ only by a town or product name, and paid links. How a page was written is not the
test. The policy names pages made "without adding value for users", and AI tools are one example of
how.

## 6. When the drop is large and lasting

Google says there "might not be anything fundamentally wrong with your content": others may now be
serving the search better. It asks for a look at the whole site, not only the pages that fell.

1. Take the pages that lost the most clicks. Grade each with `references/judgment.md` and the "Answer
   readiness" questions in `references/ai-search.md`.
2. For the two or three searches that lost the most, look at what ranks now and say what those pages
   give that this one does not.
3. Ask whether the pages that fell have something in common: one template, one subject, written
   the same way, nothing first-hand in them.
4. Turn what you find into findings and batches as usual. Where a page needs the owner's own
   knowledge, use the questions in `workflows/new-page.md`. Do not rewrite it from what is
   already online.
5. **Deleting pages is a last resort**, in Google's words. Propose it only for pages that
   cannot be saved, and never as the first batch.

Google says some changes take effect "in a few days, but it could take several months", that this
"could mean waiting until the next core update", and that there is "no guarantee". Say so once,
before the person approves any work.

## 7. Report

Write `seo/drops/<date>.md`: what was seen and where, the dates of the updates and of the site's own
changes, the numbers with their periods, the kind of drop from part 5 with its evidence, what was
ruled out, what could not be checked, and the date to look again.

Then tell the person in one short message: whether the drop is real, what kind it is and how
sure you are, and the one thing to do next, which may be nothing until a date you name. If part 4
is still waiting, say when you will need them again. Offer the details one at a time. If there
are batches, go to `workflows/changes.md`. If the site has never been audited, offer the full
audit.
