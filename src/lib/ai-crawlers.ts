// Mirrors skills/seo/references/ai-search.md, which carries each vendor's source URL and the
// date it was checked. Change both together.
type Purpose = "search" | "training" | "user request" | "training control token";

export const AI_CRAWLERS: { token: string; vendor: string; purpose: Purpose }[] = [
  { token: "OAI-SearchBot", vendor: "OpenAI", purpose: "search" },
  { token: "GPTBot", vendor: "OpenAI", purpose: "training" },
  { token: "ChatGPT-User", vendor: "OpenAI", purpose: "user request" },
  { token: "Claude-SearchBot", vendor: "Anthropic", purpose: "search" },
  { token: "ClaudeBot", vendor: "Anthropic", purpose: "training" },
  { token: "Claude-User", vendor: "Anthropic", purpose: "user request" },
  { token: "PerplexityBot", vendor: "Perplexity", purpose: "search" },
  { token: "Perplexity-User", vendor: "Perplexity", purpose: "user request" },
  { token: "Amzn-SearchBot", vendor: "Amazon", purpose: "search" },
  { token: "Amazonbot", vendor: "Amazon", purpose: "training" },
  { token: "meta-webindexer", vendor: "Meta", purpose: "search" },
  { token: "meta-externalagent", vendor: "Meta", purpose: "training" },
  { token: "CCBot", vendor: "Common Crawl", purpose: "training" },
  { token: "Google-Extended", vendor: "Google", purpose: "training control token" },
  { token: "Applebot-Extended", vendor: "Apple", purpose: "training control token" },
];

/** Names seen in robots.txt files that the vendor's own page does not list. */
export const UNLISTED_AI_TOKENS: { token: string; vendor: string }[] = [
  { token: "Claude-Web", vendor: "Anthropic" },
  { token: "anthropic-ai", vendor: "Anthropic" },
];
