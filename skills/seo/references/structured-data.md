# Structured data

Read from Google's structured data documentation on 2026-12-02. Before recommending a type, open
its page: required properties and eligibility change.

The script checks the required properties for the common types (`structured-data-incomplete`)
and flags types whose search feature is gone (`structured-data-retired`). Everything else here
is for your own reading of the markup.

## Rules that apply to all structured data

- Mark up only content that is visible to readers of the page.
- The markup must describe the page it is on, and be true.
- Use the most specific type that fits.
- A page can carry several items. Each must be complete on its own.
- Correct markup makes a page eligible for a rich result. It never guarantees one.

Source: https://developers.google.com/search/docs/appearance/structured-data/sd-policies

## Supported features

| Feature | Types | Required | Notes | Page |
| --- | --- | --- | --- | --- |
| Article | Article, NewsArticle, BlogPosting | none listed |  | https://developers.google.com/search/docs/appearance/structured-data/article |
| Breadcrumb | BreadcrumbList | `itemListElement` |  | https://developers.google.com/search/docs/appearance/structured-data/breadcrumb |
| Carousel | ItemList | `itemListElement` |  | https://developers.google.com/search/docs/appearance/structured-data/carousel |
| Course list | Course, ItemList | `description`, `name` |  | https://developers.google.com/search/docs/appearance/structured-data/course |
| Dataset | Dataset, DataCatalog, DataDownload | `description`, `name` | Used by Dataset Search only, not Google Search | https://developers.google.com/search/docs/appearance/structured-data/dataset |
| Discussion forum | DiscussionForumPosting, SocialMediaPosting | `author`, `author.name`, `datePublished` | one of `text`, `image`, `video` | https://developers.google.com/search/docs/appearance/structured-data/discussion-forum |
| Education Q&A | Quiz, Question, Answer | `hasPart` |  | https://developers.google.com/search/docs/appearance/structured-data/education-qa |
| Employer aggregate rating | EmployerAggregateRating | `itemReviewed`, `ratingValue` | one of `ratingCount`, `reviewCount` | https://developers.google.com/search/docs/appearance/structured-data/employer-rating |
| Event | Event | `location`, `location.address`, `name`, `startDate` |  | https://developers.google.com/search/docs/appearance/structured-data/event |
| Image metadata | ImageObject | `contentUrl` | one of `creator`, `creditText`, `copyrightNotice`, `license` | https://developers.google.com/search/docs/appearance/structured-data/image-license-metadata |
| Job posting | JobPosting | `datePosted`, `description`, `hiringOrganization`, `jobLocation`, `title` |  | https://developers.google.com/search/docs/appearance/structured-data/job-posting |
| Local business | LocalBusiness | `address`, `name` |  | https://developers.google.com/search/docs/appearance/structured-data/local-business |
| Math solver | MathSolver, LearningResource | `potentialAction`, `potentialAction.mathExpression-input`, `url`, `usageInfo`, `potentialAction.target` |  | https://developers.google.com/search/docs/appearance/structured-data/math-solvers |
| Movie | Movie | `image`, `name` |  | https://developers.google.com/search/docs/appearance/structured-data/movie |
| Organization | Organization | none listed | Optional. Google: "There are no required properties". It can help Google "disambiguate your organization in search results". Checked 2026-12-21 | https://developers.google.com/search/docs/appearance/structured-data/organization |
| Product | Product | none listed | See Product snippet and Merchant listing | https://developers.google.com/search/docs/appearance/structured-data/product |
| Profile page | ProfilePage, Person, Organization | `mainEntity` |  | https://developers.google.com/search/docs/appearance/structured-data/profile-page |
| Q&A | QAPage, Question, Answer, Comment | `mainEntity` |  | https://developers.google.com/search/docs/appearance/structured-data/qapage |
| Recipe | Recipe, HowTo, ItemList | `image`, `name` |  | https://developers.google.com/search/docs/appearance/structured-data/recipe |
| Review snippet | Review, AggregateRating | none listed |  | https://developers.google.com/search/docs/appearance/structured-data/review-snippet |
| Software app | SoftwareApplication, MobileApplication, WebApplication | `name`, `offers.price` | one of `aggregateRating`, `review` | https://developers.google.com/search/docs/appearance/structured-data/software-app |
| Speakable | Article, WebPage, SpeakableSpecification | none listed | one of `speakable.cssSelector`, `speakable.xPath` | https://developers.google.com/search/docs/appearance/structured-data/speakable |
| Subscription and paywalled content | CreativeWork, Article, NewsArticle, Blog, Comment, Course, HowTo, Message, Review, WebPage | `isAccessibleForFree` |  | https://developers.google.com/search/docs/appearance/structured-data/paywalled-content |
| Vacation rental | VacationRental | `containsPlace`, `containsPlace.occupancy`, `containsPlace.occupancy.value`, `identifier`, `image`, `name` | one of `latitude`, `geo.latitude`; one of `longitude`, `geo.longitude` | https://developers.google.com/search/docs/appearance/structured-data/vacation-rental |
| Video | VideoObject, Clip, BroadcastEvent, SeekToAction | `name`, `thumbnailUrl`, `uploadDate` |  | https://developers.google.com/search/docs/appearance/structured-data/video |
| Product snippet | Product, Review, Offer, AggregateOffer | `name` | one of `review`, `aggregateRating`, `offers`. Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/product-snippet |
| Merchant listing | Product, Offer | `name`, `image`, `offers` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/merchant-listing |
| Product variants | ProductGroup, Product | `name` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/product-variants |
| Loyalty program | MemberProgram, MemberProgramTier | `description`, `hasTiers`, `name` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/loyalty-program |
| Merchant return policy (organization-level) | MerchantReturnPolicy | none listed | one of `applicableCountry + returnPolicyCategory`, `merchantReturnLink`. Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/return-policy |
| Merchant shipping policy (organization-level) | ShippingService, ShippingConditions | `shippingConditions` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/shipping-policy |
| Book actions | Book, DataFeed, ReadAction, BorrowAction, LibrarySystem | `@context`, `@id`, `@type`, `author`, `name`, `url`, `workExample` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/book |
| Structured data carousels (beta) | ItemList, LocalBusiness, Product, Event | `itemListElement`, `itemListElement.item`, `itemListElement.position` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/structured-data/carousels-beta |
| Site names (WebSite) | WebSite | `name`, `url` | Not a row in the gallery; documented on its own page | https://developers.google.com/search/docs/appearance/site-names |

Some features have further requirements on nested objects. The page for each lists them.

## Removed or being phased out

| Feature | Status | Since |
| --- | --- | --- |
| FAQ (FAQPage) | Removed. No longer shown in Google Search. | May 7, 2026; documentation removed June 15, 2026 |
| How-to (HowTo) | Removed as a rich result. The type is still used inside Recipe. | September 2023 |
| Sitelinks search box | Removed | November 2024 |
| Vehicle listing, Estimated salary, Course info, Learning video, Special announcement | Removed | September 2025 |
| Practice problems | Removed | January 2026 |
| Fact check (ClaimReview) | Being phased out of Google Search | Notice added June 2025 |

Source for dates: https://developers.google.com/search/updates

Markup for a removed feature is harmless. Do not recommend adding it, and do not present removing
it as a gain. Also: do not use QAPage markup for FAQ pages. Google's Q&A page says so.
