import type { MetadataRoute } from "next";

const SITE_URL = "https://www.4impact.gr";
const DISALLOW = ["/admin", "/auth", "/api"];
const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOW },
      // Explicit entries: a crawler matching its own group ignores "*",
      // so the disallow list has to be repeated here.
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: DISALLOW })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
