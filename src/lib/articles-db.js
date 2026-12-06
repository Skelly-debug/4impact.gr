import { sql } from "@vercel/postgres";
import { sanitizeArticleHtml } from "@/lib/sanitize-html";
import { normalizeTags } from "@/lib/tags";

/**
 * Article queries. Every function takes an optional `db` tagged-template
 * function (defaults to `@vercel/postgres`' `sql`) so they can be tested
 * against any Postgres engine.
 *
 * Tags live in a `tags TEXT[]` column that is added the first time an article
 * is saved. Until then, reads simply return `tags: []`, so deploying this code
 * never breaks the existing site.
 */

let tagsColumnPromise = null;

export function ensureTagsColumn(db = sql) {
  if (!tagsColumnPromise) {
    tagsColumnPromise = db`
      ALTER TABLE articles ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}'
    `.catch((error) => {
      tagsColumnPromise = null; // retry on the next save
      throw error;
    });
  }
  return tagsColumnPromise;
}

const withTags = (row) => ({ ...row, tags: Array.isArray(row.tags) ? row.tags : [] });
const isMissingColumn = (error) => error?.code === "42703";

/** All articles (newest first), or one article when `id` is given (null if not found). */
export async function listArticles({ id = null } = {}, db = sql) {
  const run = (withTagColumn) => {
    if (withTagColumn) {
      return db`
        SELECT id, title, content, preview_text AS "previewText", author,
               image_url AS "imageUrl", hero_image AS "heroImage", thumbnail,
               published_date AS "publishedDate", tags
        FROM articles
        WHERE (${id}::text IS NULL OR id::text = ${id}::text)
        ORDER BY published_date DESC
      `;
    }
    return db`
      SELECT id, title, content, preview_text AS "previewText", author,
             image_url AS "imageUrl", hero_image AS "heroImage", thumbnail,
             published_date AS "publishedDate"
      FROM articles
      WHERE (${id}::text IS NULL OR id::text = ${id}::text)
      ORDER BY published_date DESC
    `;
  };

  let result;
  try {
    result = await run(true);
  } catch (error) {
    if (!isMissingColumn(error)) throw error;
    result = await run(false);
  }
  const rows = result.rows.map(withTags);
  return id === null ? rows : rows[0] || null;
}

export async function createArticle(input, db = sql) {
  await ensureTagsColumn(db);
  const article = {
    id: Date.now().toString(),
    publishedDate: new Date().toISOString(),
    title: input.title,
    content: sanitizeArticleHtml(input.content),
    previewText: input.previewText || "",
    author: input.author || "Admin",
    imageUrl: input.imageUrl || null,
    heroImage: input.heroImage || null,
    thumbnail: input.thumbnail || null,
    tags: normalizeTags(input.tags),
  };
  const { rows } = await db`
    INSERT INTO articles (id, title, content, preview_text, author, image_url,
                          hero_image, thumbnail, published_date, tags)
    VALUES (${article.id}, ${article.title}, ${article.content}, ${article.previewText},
            ${article.author}, ${article.imageUrl}, ${article.heroImage}, ${article.thumbnail},
            ${article.publishedDate}, ${article.tags})
    RETURNING id, title, content, preview_text AS "previewText", author,
              image_url AS "imageUrl", hero_image AS "heroImage", thumbnail,
              published_date AS "publishedDate", tags
  `;
  return withTags(rows[0]);
}

/** Returns the updated article, or null if the id does not exist. */
export async function updateArticle(input, db = sql) {
  await ensureTagsColumn(db);
  const { rows } = await db`
    UPDATE articles
    SET title = ${input.title},
        content = ${sanitizeArticleHtml(input.content)},
        preview_text = ${input.previewText || ""},
        author = ${input.author || "Admin"},
        image_url = ${input.imageUrl || null},
        hero_image = ${input.heroImage || null},
        thumbnail = ${input.thumbnail || null},
        tags = ${normalizeTags(input.tags)}
    WHERE id = ${input.id}
    RETURNING id, title, content, preview_text AS "previewText", author,
              image_url AS "imageUrl", hero_image AS "heroImage", thumbnail,
              published_date AS "publishedDate", tags
  `;
  return rows[0] ? withTags(rows[0]) : null;
}

export async function deleteArticle(id, db = sql) {
  const { rows } = await db`DELETE FROM articles WHERE id = ${id} RETURNING id`;
  return rows.length > 0;
}
