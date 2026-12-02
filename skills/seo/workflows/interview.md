# Interview

The audit told you what the site is. The interview finds out what it is for. Without that you
cannot rank the fixes or say which pages matter.

## How to ask

- One question at a time, in one short message. Wait for the answer. Do not explain why you are
  asking unless they ask.
- Never ask what the audit or the code already answered. Say what you found and ask the person to
  confirm or correct it: "From the site, this looks like a consultancy selling AI automation work
  to small businesses. Is that right?"
- Stop as soon as you can write the strategy. Five or six questions is normal. Skip any that the
  earlier answers already covered.
- If the person says "you decide" or does not know, pick a sensible default, say that it is your
  assumption, and mark it as an assumption in the strategy file.

## What you need to learn

1. **What the site is for.** What should a visitor from search do: buy, book, sign up, read,
   contact?
2. **Who it is for.** The kind of person or business, and where they are if location matters.
3. **What they would search for.** Ask in the person's own words: "What would someone type into
   Google when they need what you offer?" Collect the phrases as they say them.
4. **Which pages matter most.** If the audit found many pages, ask which three earn their keep.
5. **Who they compete with in search.** Names or addresses. Offer the competitor comparison
   (`workflows/competitor.md`) if they give any.
6. **Real data.** Many site owners have never heard of Google Search Console. Do not assume they
   have it. Ask in plain words: "Google has a free tool called Search Console that shows which
   searches bring people to your site. Have you set that up?"
   - **No, or not sure:** say that is fine and carry on without it. The strategy then says "no
     data" where numbers would go. Mention once that it is free, that setting it up means
     proving to Google they own the site, and that it starts collecting from the day it is set
     up, so the sooner the better. Offer to walk them through setting it up now, one step at
     a time, using `references/search-console.md`. Do not make it a condition of anything.
   - **Yes:** ask them to export the Performance report (last 3 months or more) as CSV and drop
     the files in `seo/data/`. Read each file with
     `node <skill folder>/scripts/search-data.mjs seo/data/<file>.csv`, which returns the rows
     and totals as JSON.
   - If they use a paid keyword tool that is already connected to this session, use it.
7. **Limits.** Anything that must not change (brand wording, page addresses already printed
   somewhere), and how much time they have for content.

## Rules

- **No invented numbers.** If there is no export and no tool, the strategy says "no data" for
  volume and difficulty. You may look at the live results page for a phrase to see what kind of
  page ranks and who holds the top places. Report what you saw, with the date.
- **Do not promise rankings or timelines.**
- If the site has very little content, say so plainly. Technical fixes help a site be read
  correctly. They do not create demand for pages that do not exist. The strategy then becomes
  mostly about which pages to write.

Go to `workflows/strategy.md`.
