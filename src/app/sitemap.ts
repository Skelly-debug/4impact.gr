import type { MetadataRoute } from "next";
import { sql } from "@vercel/postgres";

const SITE_URL = "https://www.4impact.gr";

// Rebuilt at most hourly so new articles show up without a redeploy.
export const revalidate = 3600;

const STATIC_PATHS = [
  "/",
  "/services",
  "/services/service1",
  "/services/service2",
  "/services/service3",
  "/services/service4",
  "/services/service5",
  "/services/service6",
  "/blog",
  "/about",
  "/about/who-we-are",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
  }));

  try {
    const { rows } = await sql`
      SELECT id, published_date AS "publishedDate"
      FROM articles
      ORDER BY published_date DESC
    `;
    for (const row of rows) {
      const date = row.publishedDate ? new Date(row.publishedDate) : null;
      entries.push({
        url: `${SITE_URL}/articles/${encodeURIComponent(row.id)}`,
        ...(date && !Number.isNaN(date.getTime()) ? { lastModified: date } : {}),
      });
    }
  } catch (error) {
    // Database unavailable: still serve the static pages.
    console.error("sitemap: could not load articles", error);
  }

  return entries;
}
