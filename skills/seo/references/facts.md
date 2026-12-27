# SEO facts

Every rule this skill applies is listed here with the page it comes from and the date that page
was last read. All sources are the search engine's or vendor's own pages.

Checked: 2026-12-02.

If the date above is more than six months old and a fact matters to a recommendation, fetch the
source and confirm it before relying on it. If the source disagrees with this file, the source is
right: say so in the report.

## Retired or without effect: do not recommend

| Topic | Current state | Source |
| --- | --- | --- |
| FAQ rich results | No longer shown for any site. Limited to government and health sites in August 2023, stopped entirely on May 7, 2026, documentation removed June 15, 2026. FAQPage markup is harmless but produces no search feature. | https://developers.google.com/search/updates and https://developers.google.com/search/blog/2023/08/howto-faq-changes |
| How-to rich results | Removed on all devices in September 2023. | https://developers.google.com/search/blog/2023/08/howto-faq-changes |
| Sitelinks search box | Removed from search results starting November 21, 2024. | https://developers.google.com/search/blog/2024/10/sitelinks-search-box |
| Sitemap `priority` and `changefreq` | Google ignores both. Harmless, not worth adding or tuning. | https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap |
| `rel="next"` and `rel="prev"` | Google no longer uses them. | https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading |
| Mobile-Friendly Test | The tool, its API and the Mobile Usability report were retired from December 1, 2023. | https://developers.google.com/search/blog/2023/04/page-experience-in-search |
| `llms.txt` | Google Search ignores it. It neither helps nor harms. Not a fix for anything. | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide |
| Word-count targets | Google: "there's no magical word count target, minimum or maximum". | https://developers.google.com/search/docs/fundamentals/seo-starter-guide |
| E-E-A-T as a ranking factor | Google: E-E-A-T "itself isn't a specific ranking factor". It describes what good content shows, and is useful as a way to judge content, not as a setting. | https://developers.google.com/search/docs/fundamentals/creating-helpful-content |
| Title and description length limits | Google sets no limit on either. Both are cut to fit the display. Very long ones are simply truncated, so the important words belong at the start. Treat any character count as a display guide, never as a rule. | https://developers.google.com/search/docs/appearance/title-link and https://developers.google.com/search/docs/appearance/snippet |

Not documented by Google at all, so never state them as rules: "LSI keywords", keyword density
targets, a required number of articles per topic, third-party "authority" scores as ranking
factors.

## Current rules

| Topic | Rule | Source |
| --- | --- | --- |
| Sitemap `lastmod` | Used by Google only if it is consistently and verifiably accurate. A wrong date is worse than none. | https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap |
| Pagination | Each page in a series gets its own canonical. Do not point them all at page 1. | https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading |
| Structured data and visible content | "Don't mark up content that is not visible to readers of the page." | https://developers.google.com/search/docs/appearance/structured-data/sd-policies |
| File size | When crawling for Google Search, Googlebot reads the first 2 MB of an HTML file (uncompressed), and the same for each CSS and JavaScript file. Content past that is not read. | https://developers.google.com/search/docs/crawling-indexing/googlebot |
| Error pages and JavaScript | For a page that does not return 200, rendering may be skipped. A missing page must return a real 404, not a 200 with an error message drawn by JavaScript. | https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics |
| `noindex` and canonical set by JavaScript | JavaScript cannot reliably remove a `noindex` that is in the original HTML. A canonical set by JavaScript must match the one in the HTML. Put both in the HTML as served. | https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics |
| Breadcrumbs | Shown in desktop results only since January 23, 2025. The markup is still supported. | https://developers.google.com/search/blog/2025/01/simplifying-breadcrumbs |
| Core Web Vitals | Good means, at the 75th percentile of real visits: largest contentful paint within 2.5 seconds, interaction to next paint 200 milliseconds or less, cumulative layout shift 0.1 or less. Interaction to next paint replaced first input delay in 2024. These need real-visitor data or a lab test; this skill's script does not measure them. | https://web.dev/articles/vitals and https://developers.google.com/search/docs/appearance/core-web-vitals |
| Decorative images | An image that is purely decorative should have an alt attribute that is present and empty (`alt=""`). Only a missing attribute is a fault. | https://html.spec.whatwg.org/multipage/images.html |
| Content made at scale | Generating many pages mainly to manipulate rankings is spam under Google's "scaled content abuse" policy, however the pages are made. Generative AI is a named example. Never create pages in bulk. | https://developers.google.com/search/docs/essentials/spam-policies |
| AI features in Google Search | No extra requirements, special files or special markup are needed to appear in AI Overviews or AI Mode. The ordinary rules apply: the page must be crawlable, indexable and useful. | https://developers.google.com/search/docs/fundamentals/ai-optimization-guide |
| Core updates | Broad changes that "don't target specific sites or individual web pages". Wait at least a full week after one finishes before analysing a site. Improvements can take days or several months to show, possibly not until the next core update. (Read 2026-12-27.) | https://developers.google.com/search/docs/ranking/core-updates |
| Spam updates | Improvements to the systems that detect breaches of the spam policies. After one, check the site against those policies. Recovery can take months. (Read 2026-12-27.) | https://developers.google.com/search/docs/ranking/spam-updates |
| Spam policies and AI answers | The policies also cover attempts to manipulate generative AI responses in Google Search. (Read 2026-12-27.) | https://developers.google.com/search/docs/essentials/spam-policies |
| Multiple H1 headings | No Google page says more than one H1 is a problem. Do not report it as a fault. Google notes that when a page has several prominent headings it may pick the first for the title link. | https://developers.google.com/search/docs/appearance/title-link |

## Structured data types that can produce a rich result

From Google's search gallery, 25 features: Article, Breadcrumb, Carousel, Course list, Dataset,
Discussion forum, Education Q&A, Employer aggregate rating, Event, Image metadata, Job posting,
Local business, Math solver, Movie, Organization, Product, Profile page, Q&A, Recipe, Review
snippet, Software app, Speakable, Subscription and paywalled content, Vacation rental, Video.

Source: https://developers.google.com/search/docs/appearance/structured-data/search-gallery

A type that is not in the gallery can still be valid schema.org markup. It does not produce a
search feature, so do not present adding it as an SEO gain. Before recommending any type, open its
page in the gallery and check its required properties and any limits on who qualifies.

## AI crawlers

See `ai-search.md`.

## Not covered

Bing's own guidance was not checked. Nothing in this file should be stated as Bing's position.
