// Generated from Google's structured data documentation, read 2026-12-02.
// Mirrors skills/seo/references/structured-data.md. Change both together.
export interface FeatureRule {
  feature: string;
  types: string[];
  required: string[];
  /** For each group, at least one of the properties must be present. */
  oneOf: string[][];
  url: string;
}

export const FEATURE_RULES: FeatureRule[] = [
  {
    feature: "Breadcrumb",
    types: ["BreadcrumbList"],
    required: ["itemListElement"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/breadcrumb",
  },
  {
    feature: "Event",
    types: ["Event"],
    required: ["location", "name", "startDate"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/event",
  },
  {
    feature: "Job posting",
    types: ["JobPosting"],
    required: ["datePosted", "description", "hiringOrganization", "jobLocation", "title"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/job-posting",
  },
  {
    feature: "Local business",
    types: ["LocalBusiness"],
    required: ["address", "name"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/local-business",
  },
  {
    feature: "Movie",
    types: ["Movie"],
    required: ["image", "name"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/movie",
  },
  {
    feature: "Recipe",
    types: ["Recipe"],
    required: ["image", "name"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/recipe",
  },
  {
    feature: "Software app",
    types: ["SoftwareApplication", "MobileApplication", "WebApplication"],
    required: ["name", "offers.price"],
    oneOf: [["aggregateRating", "review"]],
    url: "https://developers.google.com/search/docs/appearance/structured-data/software-app",
  },
  {
    feature: "Video",
    types: ["VideoObject"],
    required: ["name", "thumbnailUrl", "uploadDate"],
    oneOf: [],
    url: "https://developers.google.com/search/docs/appearance/structured-data/video",
  },
  {
    feature: "Product snippet",
    types: ["Product"],
    required: ["name"],
    oneOf: [["review", "aggregateRating", "offers"]],
    url: "https://developers.google.com/search/docs/appearance/structured-data/product-snippet",
  },
];

/** Types whose rich result Google has removed or is phasing out. Only the first type of each is the page-level marker. */
export const RETIRED_FEATURES: { feature: string; type: string; status: string; url: string }[] = [
  {
    feature: "Fact check",
    type: "ClaimReview",
    status: "deprecated",
    url: "https://developers.google.com/search/docs/appearance/structured-data/factcheck",
  },
  {
    feature: "FAQ",
    type: "FAQPage",
    status: "removed",
    url: "https://developers.google.com/search/docs/appearance/structured-data/faqpage",
  },
  {
    feature: "How-to",
    type: "HowTo",
    status: "removed",
    url: "https://developers.google.com/search/docs/appearance/structured-data/how-to",
  },
];
