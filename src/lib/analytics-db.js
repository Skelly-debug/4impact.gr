import { sql } from "@vercel/postgres";

/**
 * First-party blog analytics, stored in Postgres (`article_events`).
 *
 * Every function takes an optional `db` tagged-template function (defaults to
 * `@vercel/postgres`' `sql`) so the queries can be exercised against any
 * Postgres engine in tests.
 */

export const EVENT_TYPES = ["click", "view", "read"];
export const ANALYTICS_TIMEZONE = "Europe/Athens";

let schemaPromise = null;

/** Creates the events table on first use. Safe to call on every request. */
export function ensureSchema(db = sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await db`
        CREATE TABLE IF NOT EXISTS article_events (
          id               BIGSERIAL PRIMARY KEY,
          article_id       TEXT        NOT NULL,
          event_type       TEXT        NOT NULL CHECK (event_type IN ('click', 'view', 'read')),
          duration_seconds INTEGER,
          created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await db`
        CREATE INDEX IF NOT EXISTS article_events_article_created_idx
          ON article_events (article_id, created_at DESC)
      `;
      await db`
        CREATE INDEX IF NOT EXISTS article_events_created_idx
          ON article_events (created_at DESC)
      `;
    })().catch((error) => {
      schemaPromise = null; // retry on the next request
      throw error;
    });
  }
  return schemaPromise;
}

/**
 * Stores one event. Events for article ids that don't exist are dropped, so
 * the table can't be filled with junk ids. Returns true if a row was stored.
 */
export async function recordEvent({ articleId, type, durationSeconds }, db = sql) {
  await ensureSchema(db);
  const { rows } = await db`
    INSERT INTO article_events (article_id, event_type, duration_seconds)
    SELECT ${articleId}::text, ${type}::text, ${durationSeconds ?? null}::int
    WHERE EXISTS (SELECT 1 FROM articles WHERE id::text = ${articleId}::text)
    RETURNING id
  `;
  return rows.length > 0;
}

const num = (value) => (value === null || value === undefined ? 0 : Number(value));

/**
 * Per-article and site-wide blog stats for the last `days` days (calendar days
 * in Athens time, including today), plus the previous period for comparison.
 */
export async function getBlogStats(days, db = sql) {
  await ensureSchema(db);

  const bounds = await db`
    SELECT
      ((date_trunc('day', NOW() AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)
        - ((${days}::int - 1) * INTERVAL '1 day')) AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)::text AS start_ts,
      ((date_trunc('day', NOW() AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)
        - ((2 * ${days}::int - 1) * INTERVAL '1 day')) AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)::text AS prev_start_ts
  `;
  const start = bounds.rows[0].start_ts;
  const prevStart = bounds.rows[0].prev_start_ts;

  const [totalsRes, dailyRes, articlesRes] = await Promise.all([
    db`
      SELECT
        COUNT(*) FILTER (WHERE event_type = 'click' AND created_at >= ${start}::timestamptz)::int AS clicks,
        COUNT(*) FILTER (WHERE event_type = 'view'  AND created_at >= ${start}::timestamptz)::int AS views,
        COUNT(*) FILTER (WHERE event_type = 'read'  AND created_at >= ${start}::timestamptz)::int AS reads,
        AVG(duration_seconds) FILTER (WHERE event_type = 'read' AND created_at >= ${start}::timestamptz)::float8 AS avg_read_seconds,
        COUNT(*) FILTER (WHERE event_type = 'click' AND created_at <  ${start}::timestamptz)::int AS prev_clicks,
        COUNT(*) FILTER (WHERE event_type = 'view'  AND created_at <  ${start}::timestamptz)::int AS prev_views,
        COUNT(*) FILTER (WHERE event_type = 'read'  AND created_at <  ${start}::timestamptz)::int AS prev_reads,
        AVG(duration_seconds) FILTER (WHERE event_type = 'read' AND created_at <  ${start}::timestamptz)::float8 AS prev_avg_read_seconds
      FROM article_events
      WHERE created_at >= ${prevStart}::timestamptz
    `,
    db`
      SELECT
        to_char(d.day, 'YYYY-MM-DD') AS day,
        COALESCE(e.clicks, 0)::int AS clicks,
        COALESCE(e.views, 0)::int  AS views,
        COALESCE(e.reads, 0)::int  AS reads
      FROM generate_series(
        (${start}::timestamptz AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)::date,
        (NOW() AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)::date,
        INTERVAL '1 day'
      ) AS d(day)
      LEFT JOIN (
        SELECT
          (created_at AT TIME ZONE ${ANALYTICS_TIMEZONE}::text)::date AS day,
          COUNT(*) FILTER (WHERE event_type = 'click') AS clicks,
          COUNT(*) FILTER (WHERE event_type = 'view')  AS views,
          COUNT(*) FILTER (WHERE event_type = 'read')  AS reads
        FROM article_events
        WHERE created_at >= ${start}::timestamptz
        GROUP BY 1
      ) e ON e.day = d.day::date
      ORDER BY d.day
    `,
    db`
      SELECT
        a.id::text AS id,
        a.title,
        a.published_date AS "publishedDate",
        COUNT(e.id) FILTER (WHERE e.event_type = 'click')::int AS clicks,
        COUNT(e.id) FILTER (WHERE e.event_type = 'view')::int  AS views,
        COUNT(e.id) FILTER (WHERE e.event_type = 'read')::int  AS reads,
        ROUND(AVG(e.duration_seconds) FILTER (WHERE e.event_type = 'read'))::int AS avg_read_seconds
      FROM articles a
      LEFT JOIN article_events e
        ON e.article_id = a.id::text
       AND e.created_at >= ${start}::timestamptz
      GROUP BY a.id, a.title, a.published_date
      ORDER BY views DESC, clicks DESC, a.published_date DESC
    `,
  ]);

  const t = totalsRes.rows[0] || {};
  const totals = {
    clicks: num(t.clicks),
    views: num(t.views),
    reads: num(t.reads),
    avgReadSeconds: t.avg_read_seconds === null || t.avg_read_seconds === undefined ? null : Math.round(Number(t.avg_read_seconds)),
    previous: {
      clicks: num(t.prev_clicks),
      views: num(t.prev_views),
      reads: num(t.prev_reads),
      avgReadSeconds:
        t.prev_avg_read_seconds === null || t.prev_avg_read_seconds === undefined
          ? null
          : Math.round(Number(t.prev_avg_read_seconds)),
    },
  };

  const articles = articlesRes.rows.map((row) => {
    const views = num(row.views);
    const reads = num(row.reads);
    return {
      id: row.id,
      title: row.title,
      publishedDate: row.publishedDate,
      clicks: num(row.clicks),
      views,
      reads,
      readRate: views > 0 ? Math.min(1, reads / views) : null,
      avgReadSeconds: row.avg_read_seconds === null || row.avg_read_seconds === undefined ? null : Number(row.avg_read_seconds),
    };
  });

  return {
    days,
    totals,
    daily: dailyRes.rows.map((row) => ({
      day: row.day,
      clicks: num(row.clicks),
      views: num(row.views),
      reads: num(row.reads),
    })),
    articles,
  };
}
