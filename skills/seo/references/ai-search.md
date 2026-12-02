# AI search and AI crawlers

Checked: 2026-12-02, against each vendor's own page.

## What to tell people

- **There is no separate AI optimisation.** Google states that appearing in its AI features needs
  nothing beyond the ordinary rules. What helps is the same as for search: content that can be
  crawled, is in the HTML, and answers the question.
  Source: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- **`llms.txt` is not a fix.** Google Search ignores it. It neither helps nor harms.
  Source: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- **Whether to allow AI crawlers is the owner's decision.** Report what the site's robots.txt does
  today and what each choice means. Do not treat blocking as a fault.
- **Content that needs JavaScript is a risk for AI assistants.** Whether a given AI crawler runs
  JavaScript is not something its vendor documents. State the fact about the page ("this content
  is not in the HTML as served"), not a claim about a crawler.

## Three kinds of crawler

- **Search crawlers** build the index an AI assistant searches. Blocking one can keep the site out
  of that assistant's answers and citations.
- **Training crawlers** collect text to train models. Blocking one does not affect whether the
  assistant can find and cite the site.
- **User-request fetchers** load a page because a person asked the assistant about it. Several
  vendors say these may not follow robots.txt.

## Tokens each vendor lists

| Vendor | Token | Kind | Follows robots.txt, per the vendor | Source |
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

## Things to check on a site

- **Tokens that no vendor lists.** `Claude-Web` and `anthropic-ai` do not appear on Anthropic's
  page. A robots.txt rule written for them does nothing for Anthropic's current crawlers. If the
  intent was to allow or block Anthropic, the rule should name the tokens above.
- **Blocking training but expecting citations, or the reverse.** Check that what is blocked
  matches what the owner wants. Blocking `GPTBot` does not block `OAI-SearchBot`.
- **`Google-Extended` does not opt a site out of AI Overviews.** That is a separate control in
  Search Console. Source: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- **Firewalls and bot protection** can block these crawlers even when robots.txt allows them. The
  script cannot see this. If the owner wants AI visibility and uses bot protection, tell them to
  check its settings.

## Still changing

A shared robots.txt signal for opting out of AI training was announced in late 2026, with wider
support expected in 2027. Check the vendor pages above before advising on training opt-outs.
