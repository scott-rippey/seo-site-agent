// Mirrors skills/seo/references/ai-search.md, which carries each vendor's source URL and the
// date it was checked. Change both together.
type Purpose = "search" | "training" | "user request" | "training control token";

export const AI_CRAWLERS: { agent: string; vendor: string; purpose: Purpose }[] = [
  { agent: "OAI-SearchBot", vendor: "OpenAI", purpose: "search" },
  { agent: "GPTBot", vendor: "OpenAI", purpose: "training" },
  { agent: "ChatGPT-User", vendor: "OpenAI", purpose: "user request" },
  { agent: "Claude-SearchBot", vendor: "Anthropic", purpose: "search" },
  { agent: "ClaudeBot", vendor: "Anthropic", purpose: "training" },
  { agent: "Claude-User", vendor: "Anthropic", purpose: "user request" },
  { agent: "PerplexityBot", vendor: "Perplexity", purpose: "search" },
  { agent: "Perplexity-User", vendor: "Perplexity", purpose: "user request" },
  { agent: "Amzn-SearchBot", vendor: "Amazon", purpose: "search" },
  { agent: "Amazonbot", vendor: "Amazon", purpose: "training" },
  { agent: "meta-webindexer", vendor: "Meta", purpose: "search" },
  { agent: "meta-externalagent", vendor: "Meta", purpose: "training" },
  { agent: "CCBot", vendor: "Common Crawl", purpose: "training" },
  { agent: "Google-Extended", vendor: "Google", purpose: "training control token" },
  { agent: "Applebot-Extended", vendor: "Apple", purpose: "training control token" },
];

/** Names seen in robots.txt files that the vendor's own page does not list. */
export const UNLISTED_AI_AGENTS: { agent: string; vendor: string }[] = [
  { agent: "Claude-Web", vendor: "Anthropic" },
  { agent: "anthropic-ai", vendor: "Anthropic" },
];
