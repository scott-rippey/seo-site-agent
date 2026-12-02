# Interview

The audit told you what the site is. The interview finds out what it is for. Without that you
cannot rank the fixes or say which pages matter.

## How to ask

- Number the questions as you ask them, Q1, Q2, Q3, in the order asked, and say roughly how
  many are left.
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
2. **Who it is for, and where.** The kind of person or business. Then ask about place as its own
   question, of every site that sells to people: "Do you want to be found by people near you as
   well as anywhere? If so, which towns?" Do not ask "does location matter". A business that
   works with anyone says no to that, and still wants to be found in its own area.
   - If they name places, ask whether the business has a Google Business Profile, saying what
     it is in one sentence (the free listing that shows a business in Google Maps and in local
     results). This applies to service and consulting businesses, not only shops. If they have
     one, walk them through looking at it, one step at a time: is it verified, which areas does
     it list, is anything marked incomplete? Compare the areas with what the site says. If
     they differ, that is a finding. If they have none, say that it is managed outside the
     website and offer to walk them through Google's current page for creating one.
3. **How they describe what they sell.** In their own words: "How do you describe what you do
   to someone who asks?" Ask this before you form a view on which pages are missing. An owner
   who does not see the business as a list of services will reject a services page, however
   the site looks from outside. The strategy uses their framing, not the site type's.
4. **What they would search for.** Ask in the person's own words: "What would someone type into
   Google when they need what you offer?" Collect the phrases as they say them.
5. **Which pages matter most.** If the audit found many pages, ask which three earn their keep.
6. **Who they compete with in search.** Names or addresses. Offer the competitor comparison
   (`workflows/competitor.md`) if they give any.
7. **Real data.** Many site owners have never heard of Google Search Console. Do not assume they
   have it. Say what it is in one sentence (a free Google tool that shows which searches bring
   people to the site), then have them look instead of asking them to remember: "Open
   https://search.google.com/search-console and tell me what you see." People often have a
   property that was set up long ago, or by someone else, and say no.
   - **They see their site listed:** it exists. Skip the set-up and go to the export. Run the
     closing checks in `references/search-console.md` before you leave the subject.
   - **No property, or they would rather not look:** say that is fine and carry on without it. The strategy then says "no
     data" where numbers would go. Mention once that it is free, that setting it up means
     proving to Google they own the site, and that it starts collecting from the day it is set
     up, so the sooner the better. Offer to walk them through setting it up now, one step at
     a time, using `references/search-console.md`. Do not make it a condition of anything.
   - **The export:** walk them through exporting the Performance report (last 3 months or
     more), as in `references/search-console.md`. It usually arrives as a zip in their
     downloads folder. Ask where it landed, then unzip it yourself into `seo/data/<date>/`.
     Read each file with
     `node <skill folder>/scripts/search-data.mjs "seo/data/<date>/<file>.csv"`, which returns
     the rows and totals as JSON. Quote the path: some file names have spaces. One or two files
     in the export are not performance tables, and the script says so. That is expected.
     If the output has `hosts`, the property covers more than one site (a Domain property
     includes every subdomain). Use the figures for the host you are auditing, never the
     overall total, and say which host each number belongs to.
   - If they use a paid keyword tool that is already connected to this session, use it.
8. **Limits.** Anything that must not change (brand wording, page addresses already printed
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
