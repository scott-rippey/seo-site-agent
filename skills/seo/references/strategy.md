# Strategy playbook

How to think about a site's search strategy once the audit and the interview are done. Two kinds
of statement appear here, and they are labelled:

- **Google says**: taken from Google's own documentation, with the source. Checked 2026-12-02.
- **Practice**: how experienced people approach it. Useful, but not a rule from any search
  engine. Present it to the user as advice, never as a requirement.

## 1. Start from the person searching

**Practice.** Every search has a purpose. Work out which of these a phrase is, because it decides
what kind of page can answer it:

| The searcher wants to | Words that signal it | The page that answers |
| --- | --- | --- |
| Learn something | how to, what is, guide, tips, why | An article or guide that answers the question directly |
| Compare before deciding | best, top, review, vs, alternative, pricing | A comparison, a buyer's guide, a pricing page |
| Do or buy something | buy, order, book, download, sign up, near me | A product, service, booking or sign-up page |
| Reach a specific site | a brand or product name, login | The home page or that product's page |

A page of the wrong kind does not rank for a search, however well it is tuned. Check what kind of
page holds the top places today before deciding what to build (see `workflows/strategy.md`).

## 2. Choose which searches to go after

**Practice.** Broad, short phrases are searched the most and are the hardest to win. Longer, more
specific phrases are searched less, are easier to win, and bring visitors who know what they
want. A site that is new or small should start with the specific ones.

Rank the candidates by three things, in this order:

1. **Fit.** Would a visitor from this search want what the site offers? A search that does not
   fit is worth nothing at any volume.
2. **Evidence of demand.** Real numbers if the user has them (Search Console, or a keyword tool
   they already use). Otherwise: does the phrase get autocompleted, are there related searches,
   does a competitor have a page for it? Say which kind of evidence you have. With no numbers,
   write "no data".
3. **Who holds it now.** If the first page is all large, established sites, treat it as a long
   project. If smaller sites or weak pages rank, it is within reach.

If the user's own tool reports a "difficulty" or "authority" score, you can use it to compare
phrases. Say whose estimate it is. These scores are made by tool vendors. Google does not use
them.

## 3. One page for each search

**Practice.** Give each search purpose one page. When two pages answer the same search, they
compete with each other and neither does well. The fix is to merge them, or to make one clearly
about something else, and to point links for that subject at the page that should win.

**Google says** the same content at several addresses is "inefficient, but it's not something
that will cause a manual action." There is no duplicate content penalty to warn people about.
Use a canonical tag or a redirect to pick one address.
Source: https://developers.google.com/search/docs/fundamentals/seo-starter-guide

## 4. Content

**Google says** there is no word count to aim for: "there's no magical word count target, minimum
or maximum." Never set a length target. Length follows from what it takes to answer the search.
Source: https://developers.google.com/search/docs/fundamentals/seo-starter-guide

**Google says** to ask of a page: does it give original information or analysis, would someone
bookmark or share it, and does it show first-hand experience? Does a byline lead to background
on the author? Source:
https://developers.google.com/search/docs/fundamentals/creating-helpful-content

**Google says** articles should show a date readers can see, and say so in structured data with
`datePublished` or `dateModified`.
Source: https://developers.google.com/search/docs/appearance/publication-dates

**Practice.** Group related pages around a subject: one page that covers the subject broadly and
links to pages that each go deep on one part, with those linking back. This helps readers and
makes the site's coverage clear. It is a way to organise, not a formula. Do not prescribe a
number of pages.

**Practice.** Keep pages current where the subject changes (prices, statistics, product details,
anything dated). Leave pages alone where it does not. Changing a date without changing the
content helps nobody.

**Google says** creating many pages mainly to rank, however they are made, is spam.
Source: https://developers.google.com/search/docs/essentials/spam-policies

**Google says** this about writing with AI. It does not forbid it: generative AI "can be
particularly useful when researching a topic, and to add structure to original content."
Generating "many pages without adding value for users" may break the scaled content abuse
policy. The owner has to "focus on accuracy, quality, and relevance", because output "may contain
inaccuracies", and that review covers titles, descriptions, structured data and image alt text as
well as the page. Google also suggests telling readers how content was made where they would
expect to know.
Source: https://developers.google.com/search/docs/fundamentals/using-gen-ai-content

**Google says** to ask whether a page is "mainly summarizing what others have to say without
adding much value", and whether it shows "first-hand expertise". Inventing an author, credentials
or a profile to make content look expert-written "is a form of deception".
Source: https://developers.google.com/search/docs/fundamentals/creating-helpful-content

So when this skill drafts a page, the substance comes from the owner (their cases, numbers and
views) and the skill supplies structure and wording. A page with nothing first-hand in it is not
drafted. `workflows/new-page.md` is the procedure.

**Google says** its AI answers work by running several related searches for one question and
reading the pages that come back, and that this is no reason to make a page for every variation:
doing so mainly to influence rankings or AI answers is scaled content abuse. One good page that
covers the subject serves search and AI answers alike. See `ai-search.md`.
Source: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

## 5. Addresses and structure

**Google says** to use readable words in addresses and to separate them with hyphens, not
underscores. Query parameters are fine: Google can crawl them.
Source: https://developers.google.com/search/docs/crawling-indexing/url-structure

**Google says** the more internal links point at a page, the more important it looks relative to
the site's other pages. So the pages that matter most should be the easiest to reach.
Source:
https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure

**Google says** link text should be "descriptive, reasonably concise, and relevant". "Click here"
and "read more" tell nobody what is behind the link.
Source: https://developers.google.com/search/docs/crawling-indexing/links-crawlable

**Practice.** Keep important pages within a few clicks of the home page. Add breadcrumbs on deep
sites. Pick one address form (with or without a trailing slash, with or without www) and use it
everywhere.

## 6. Links from other sites

**Practice.** Links from relevant, respected sites still matter. The honest ways to earn them:
publish something worth citing (original data, a useful tool, a thorough guide), tell people who
would care, write for publications your audience reads, ask to be added where you belong.

**Google says** buying or selling links for ranking is link spam, including "exchanging money for
links, or posts that contain links". A paid or sponsored link must carry `rel="sponsored"` or
`rel="nofollow"`. Never recommend buying links, link exchanges, or directories that exist only
for links.
Sources: https://developers.google.com/search/docs/essentials/spam-policies and
https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links

## 7. By kind of site

**Practice**, unless a source is given.

**Store.** Each product page needs its own description, with price and availability on the page.
Category pages need a purpose and some text of their own. Filters that create many near-identical
addresses are the usual hidden problem. Three different tools apply, and they must not be mixed
up:

- To stop Google spending its time crawling filter addresses, Google's advice is to disallow them
  in robots.txt. That controls crawling. It does not remove anything from search results.
- To get filter addresses that are already in search results taken out, use `noindex` on them,
  and leave them crawlable. Google says: "For the noindex rule to be effective, the page or
  resource must not be blocked by a robots.txt file". Blocking them at the same time stops the
  `noindex` from ever being seen. Only after they have dropped out consider blocking.
- A canonical tag is for a filter address that shows the same products as the main page (a
  different sort order, for example). Google calls it "a strong signal", not a command: when the
  filtered page shows different products, Google may keep it. Do not rely on a canonical tag to
  remove a page. Where the owner has Search Console, its URL Inspection shows which address
  Google chose.

Check which situation the store is in before recommending any of them.
Sources: https://developers.google.com/crawling/docs/faceted-navigation,
https://developers.google.com/search/docs/crawling-indexing/block-indexing and
https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls

**Local business.** Google says local results are "mainly based on relevance, distance, and
popularity". They are drawn from Google Business Profiles, which are managed outside the
website. Ask whether the owner has claimed theirs and keeps it accurate. If not, that comes
before anything on the site. On the
site: the same name, address and phone number everywhere, a page for each real location, and
content that is actually about that place.
Source: https://support.google.com/business/answer/7091

**Software product.** A page for each thing the product does, in the buyer's words. Pages for the
comparisons buyers make. Pricing that can be read. Documentation that is public and in the HTML.

**Blog or content site.** One search per post. A real author. Dates. Links between related posts
and back to the section. Review old posts for accuracy.

**More than one language or country.** Google says to use a separate address for each version
and to connect them with `hreflang`. The options are a country domain (`example.de`), a
subdomain (`de.example.com`), or a folder (`example.com/de/`). Folders are the least work to run.
Do not swap content by the visitor's IP address.
Source:
https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites

## 8. What to measure

**Practice.** Measure what the business gets: clicks from search, which searches and pages bring
them, and what those visitors then do (buy, book, sign up, get in touch). Rankings are a means.

Do not present these as ranking factors, because Google does not document them as such: bounce
rate, time on site, pages per visit, and third-party authority scores.

## 9. How long it takes

**Google says:** "Some changes might take effect in a few hours, others could take several
months. In general, you likely want to wait a few weeks to assess whether your work had
beneficial effects."
Source: https://developers.google.com/search/docs/fundamentals/seo-starter-guide

Never promise a ranking or a date. A new site with few links pointing at it should expect months,
not weeks, for competitive searches.

## 10. Mistakes to steer people away from

- Going after searches the site cannot realistically win yet, and ignoring specific ones it can.
- Writing for a search without checking what kind of page ranks for it.
- Several pages chasing the same search.
- Repeating a phrase to "optimise" a page. Google's spam policies call this keyword stuffing.
- Fixing technical details on a site that has little worth finding. Say so plainly when the
  real gap is content.
- Expecting results in days.
