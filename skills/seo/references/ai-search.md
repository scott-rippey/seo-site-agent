# AI answers: AEO, GEO and AI crawlers

"AEO" (answer engine optimisation) and "GEO" (generative engine optimisation) are names for
getting a site cited in AI answers: Google's AI Overviews and AI Mode, ChatGPT, Claude,
Perplexity and others. This file is what the skill knows about it.

Checked: 2026-12-02, against each company's own page. Statements are marked the same way as in
`strategy.md`: **Google says** (or another company says) for what is documented, **Practice** for
advice no company has published.

## The position to take

**Google says** AEO and GEO are SEO: "From Google Search's perspective, optimizing for
generative AI search is optimizing for the search experience, and thus still SEO." Its AI
answers are built by running searches against the normal search index and reading the pages
that come back. A page has to be indexed and eligible for a snippet to appear in them.
Source: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

So audit and plan for search and AI answers as one job. Never sell them as two. Everything in
the audit already serves both. This file adds what is particular to AI answers.

**No company publishes how it chooses which pages to cite.** OpenAI, Anthropic and Perplexity
each document one thing a site owner controls: whether their crawler may fetch the site. Anything
said beyond that about "ranking" in ChatGPT, Claude or Perplexity is practice, and must be
presented as practice.

## What Google says matters for AI answers

From the guide above. In Google's order of importance:

1. **Content that is not a commodity.** "Creating content that people find unique, compelling,
   and useful will likely influence your website's presence in generative AI search in the long
   run more than any of the other suggestions in this guide." A first-hand account or an expert's
   own view counts. A summary of what is already everywhere does not. Google's example of a
   commodity title is "7 Tips for First-Time Homebuyers".
2. **Accurate, current facts.** "Check your pages for factual errors, and update them when
   information changes."
3. **Clear organisation for readers.** Paragraphs, sections and headings that give "a clear
   structure".
4. **Images and video** where they help, since AI answers can show them.
5. **A sound technical base.** Crawlable, indexed, working JavaScript, good page experience,
   little duplication.
6. **Business details in Google's own products** for shops and local businesses: Merchant Center
   and Google Business Profile. These are managed outside the website.

## What Google says to ignore

Also from the guide. Do not recommend any of these as a way into Google's AI answers:

- **`llms.txt` and other special files or markup.** "Google Search ignores them." Having one
  neither helps nor harms. Other services may read such files. If a user wants one for that
  reason, that is their choice, and it is not an SEO or AEO fix.
- **"Chunking" content** into small pieces for AI. Not needed. "There's no ideal page length."
- **Rewriting content for AI systems**, or adding every variation of a phrase.
- **Seeking inauthentic mentions** of the brand around the web.
- **Special structured data.** "There's no special schema.org markup you need to add." Ordinary
  structured data is still worth having for rich results.
- **A page for every variation of a question.** Creating them mainly to influence rankings or AI
  answers falls under the scaled content abuse policy.

## Controls that keep a page out of AI answers

Check these when a site wants to be cited and is not, or wants out and is not:

- **`nosnippet`** stops content being used in Google's AI Overviews and AI Mode as well as in
  ordinary snippets, and `max-snippet:0` removes the snippet in the same way. The script reports pages that set them
  (`snippet-blocked`). A site that set `nosnippet` years ago for another reason has opted out of
  AI answers without knowing it.
- **Search Console has a control for Search generative AI features.** That, not robots.txt, is
  how a site opts out of AI Overviews and AI Mode while staying in search. Sites are included by
  default, and one that is excluded cannot appear in them.
  Source: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- **`Google-Extended` does not control AI Overviews.** It governs training and grounding outside
  Search.
- **robots.txt rules for each AI company's crawlers**, below.
- **Firewalls and bot protection** can block AI crawlers that robots.txt allows. The script
  cannot see this. Perplexity's page says a firewall may need a rule to let its crawlers in. If
  the owner wants AI visibility and uses bot protection, tell them to check it.

## Three kinds of crawler

- **Search crawlers** build the index an AI assistant searches. Blocking one can keep the site out
  of that assistant's answers and citations.
- **Training crawlers** collect text to train models. Blocking one does not affect whether the
  assistant can find and cite the site.
- **User-request fetchers** load a page because a person asked the assistant about it. Several
  companies say these may not follow robots.txt.

Whether to allow each kind is the owner's decision. Report what the site does today and what
each choice means. Never treat blocking as a fault.

**OpenAI says** "a webmaster can allow OAI-SearchBot in order to appear in search results while
disallowing GPTBot". **Perplexity says** "To ensure your site appears in search results, we
recommend allowing PerplexityBot". **Anthropic says** disabling Claude-SearchBot "may reduce your
site's visibility and accuracy in user search results". Sources are in the table.

## Tokens each company lists

| Company | Token | Kind | Follows robots.txt, per the company | Source |
| --- | --- | --- | --- | --- |
| OpenAI | OAI-SearchBot | Search | Yes | https://developers.openai.com/api/docs/bots |
| OpenAI | GPTBot | Training | Yes | same |
| OpenAI | ChatGPT-User | User request | Rules "may not apply" | same |
| OpenAI | OAI-AdsBot | Ad checks | See source | same |
| Anthropic | Claude-SearchBot | Search | Yes | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler |
| Anthropic | ClaudeBot | Training | Yes | same |
| Anthropic | Claude-User | User request | Yes | same |
| Perplexity | PerplexityBot | Search (stated as not for training) | Yes | https://docs.perplexity.ai/docs/resources/perplexity-crawlers |
| Perplexity | Perplexity-User | User request | "Generally ignores" them | same |
| Google | Google-Extended | Control token only, not a crawler. Governs training and grounding outside Search. Does not control AI Overviews. | n/a | https://developers.google.com/crawling/docs/google-extended |
| Apple | Applebot-Extended | Control token only. Does not crawl. Training opt-out. | n/a | https://support.apple.com/en-us/119829 |
| Amazon | Amzn-SearchBot | Search (no training) | Yes | https://developer.amazon.com/docs/amazonbot/amazonbot |
| Amazon | Amazonbot | May be used for training | Yes | same |
| Amazon | Amzn-User | User request | "May not follow all" rules | same |
| Meta | meta-webindexer | Search | See source | https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers |
| Meta | meta-externalagent | Training and indexing | See source | same |
| Meta | meta-externalfetcher | User request | May bypass | same |
| Common Crawl | CCBot | Open web archive, widely used as training data | Yes | https://commoncrawl.org/ccbot |

Things to check in a robots.txt:

- **Names no company lists.** `Claude-Web` and `anthropic-ai` do not appear on Anthropic's page. A
  rule written for them does nothing for Anthropic's current crawlers. The script reports this
  (`robots-unlisted-ai-token`).
- **Blocking training but expecting citations, or the reverse.** Blocking `GPTBot` does not block
  `OAI-SearchBot`. Check that what is blocked matches what the owner wants.
- **A blanket block.** `User-agent: *` with `Disallow: /` shuts out every crawler that has no
  group of its own, AI search crawlers included.

## Content that needs JavaScript

No AI company documents whether its crawler runs JavaScript. Google's does. So a page whose
content only appears after JavaScript runs is readable by Google and of unknown readability to
the others. Report the fact about the page ("this content is not in the HTML as served"), never
a claim about a particular crawler. The script reports it (`content-needs-javascript`). Having
the content in the HTML as served removes the question.

## Answer readiness

A review of the pages that matter, done by reading them. Grade each question good, needs work
or unknown, as in `judgment.md`. Questions 1 to 4 come from Google's guide. Questions 5 to 7 are
practice.

1. **Is there something here only this business could have written?** First-hand experience,
   their own numbers, their own method, a stated opinion. If the page could sit unchanged on a
   competitor's site, it is commodity content.
2. **Are the facts right and current?** Prices, dates, version numbers, statistics, names. A
   wrong fact that gets quoted in an AI answer is worse than not being quoted.
3. **Can a reader find the answer?** Headings that say what each section covers. One subject per
   section.
4. **Is the page indexable with a snippet?** No `noindex`, no `nosnippet`, reachable by links.
   That is what Google requires. Content that only appears after JavaScript runs does not fail
   this question, because Google runs JavaScript. Note it separately as an unknown for other
   assistants' crawlers, and do not grade the page down for Google or call for a rebuild on this
   ground alone.
5. **Does the page answer its question directly, near the top, in a sentence or two that would
   still make sense if quoted alone?** Then the detail. (Practice.)
6. **Is it clear who is speaking and when?** A named author or business, a visible date, and for
   claims, where the figure comes from. (Practice, and it overlaps Google's advice on bylines and
   dates in `strategy.md`.)
7. **Is the business described the same way everywhere on the site?** Name, what it does, where
   it is. Conflicting descriptions give an assistant conflicting facts to repeat. (Practice.)

Do not turn these into a score. Do not suggest rewriting a good page to "sound like an answer".

## Measuring it

- **Google says** Search Console reports how a site appears in AI Overviews and AI Mode: a
  generative AI performance report, and an Insights report that groups the searches which led to
  the site appearing. "Impression share shows how often generative AI responses for a query
  group included a link to your site." These reports are read in Search Console. See
  `search-console.md` for setting it up.
- **Google says** the generative AI performance report shows clicks and click-through rate as
  well as impressions, since December 1, 2026. It suggests four uses: study the pages with a high
  click-through rate, see which pages keep earning clicks, look at which groups of searches are
  rising, and check the impression share for the subjects that matter to the business. The search
  groups and impression share are being released gradually, so a person may not have them yet.
  (Read 2026-12-27.)
  Source: https://developers.google.com/search/blog/2026/12/search-generative-ai-insights
- **Google says** the referrer a site receives from Search holds only Google's address, not the
  page or the search. Links that people in the United Kingdom follow from its AI answers also
  carry `googsrc=ai-uk`, which a site's own analytics can count. A redirect that drops the query
  string loses it. That is only part of the traffic: use the Search Console report for the full
  figure. (Read 2026-12-27.)
  Source: https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic
- **Practice.** For other assistants, look in the site's analytics for visits whose referrer is
  an AI assistant's own domain. Ask the owner what their analytics shows. Do not state what a
  particular assistant sends.
- **Practice.** Asking an assistant a question and seeing whether the site is cited is a spot
  check, not a measurement. Answers vary between people and from one day to the next. If you do
  it, say exactly what was asked, where, and when, and do not generalise from it.

## Agents that use a website

**Google says** AI agents may operate a site on a person's behalf, reading the page structure and
the accessibility information, and publishes guidance for it. This is new and changing. Mention
it only where the site's business depends on tasks an agent might do (booking, buying,
comparing), and fetch Google's current guidance before advising. Good accessibility and real
HTML controls are the base either way.

## Still changing

A shared robots.txt signal for opting out of AI training was announced in late 2026, with wider
support expected in 2027. Check the company pages above before advising on training opt-outs.
Microsoft's guidance for Bing and Copilot was not checked. Do not state it.
