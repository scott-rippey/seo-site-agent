# Strategy

Write `seo/strategy.md` from `templates/strategy.md`, using the audit and the interview together.
Neither alone is enough: the audit shows what exists, the interview shows what it is for.

Read `references/strategy.md` first. It is the playbook: how to pick searches, match them to
pages, and what applies to each kind of site, with what Google says kept apart from what is
only common practice.

## How to build it

1. **Map searches to pages.** For each phrase the person gave, and each query in their Search
   Console export, decide which existing page should answer it. One page per search intent. Where
   two pages compete for one intent, say which should win. Where no page fits, record it as a
   page to write.
2. **Look at what ranks.** For the two or three searches that matter most, search the phrase
   with your web search tool and note what kind of page holds the top places (a guide, a product
   page, a tool, a local listing). A page of the wrong kind will not rank however well it is
   tuned. Record the date, and call it a sample: results differ by place and by person. If you
   have no search tool, write "not checked" in that section. Do not skip it silently, and do
   not guess. `workflows/new-page.md` checks again for each page before it is written.
3. **Set requirements the next audit can check.** Each line in the checklist must be something a
   later run can mark met, not met, or cannot tell. "Home page title names the service and the
   area" can be checked. "Improve SEO" cannot.
4. **Mark every assumption.** Anything the person did not confirm is labelled as your assumption.
5. **Leave out what does not apply.** No section is mandatory. A five-page service site does not
   need a content calendar.

## What not to put in it

- Word-count targets, keyword-density targets, or a fixed number of articles. Google documents
  none of these.
- Estimated search volumes or difficulty scores without a named source.
- Advice that `references/facts.md` marks as retired.

Where there is a real choice to make (which search a page should serve, whether to merge two
pages, whether to write something new), explain the trade-off in a sentence: what it costs and
what it could bring. Give your recommendation.

Tell the person the strategy is written and where. Give its core in three or four lines: the
searches it goes after, and the one or two things the site most lacks. Ask one question: does
that match what they want? Do not recite the file. Take corrections one at a time. It is their
strategy. Then go to `workflows/changes.md`. Pages the strategy says to write are handled after
the fixes, by `workflows/new-page.md`.
