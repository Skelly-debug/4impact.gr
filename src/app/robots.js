
const SITE_URL = "https://www.4impact.gr";
const ALLOW = ["/", "/api/articles"]; // blog list is fetched from here; longest match wins over /api
const DISALLOW = ["/admin", "/auth", "/api"];
const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];

export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: ALLOW, disallow: DISALLOW },
      // Explicit entries: a crawler matching its own group ignores "*",
      // so the disallow list has to be repeated here.
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: ALLOW, disallow: DISALLOW })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
