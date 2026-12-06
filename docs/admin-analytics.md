# Admin analytics

The admin area (`/admin`) has three pages:

| Page | What it shows | Data source |
| --- | --- | --- |
| Dashboard | Users, sessions, page views, devices, traffic sources, countries, top pages, live users | Google Analytics 4 (Data API) |
| Blog analytics | Clicks, views, reads and average read time per article, daily trend | First-party tracking in Postgres |
| Articles | Create / edit / delete articles, with 30-day clicks / views / reads on each row | Postgres |

## 1. Connect Google Analytics (Dashboard)

The gtag snippet is already on the site. The dashboard reads the numbers through a read-only service account:

1. Google Cloud Console: enable **Google Analytics Data API**, create a **service account**, download its **JSON key**.
2. GA4 > Admin > **Property access management**: add the service account e-mail with the **Viewer** role.
3. GA4 > Admin > **Property details**: copy the numeric **Property ID** (not the `G-XXXX` measurement id).
4. Add these environment variables (Vercel > Settings > Environment Variables) and redeploy:

```
GA_PROPERTY_ID=123456789
GA_CLIENT_EMAIL=name@project.iam.gserviceaccount.com
GA_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
# or, instead of the two lines above, the whole JSON key on one line:
# GA_SERVICE_ACCOUNT_JSON={"type":"service_account", ...}
```

Until these are set the dashboard shows a setup card and the Blog analytics page keeps working.

## 2. Blog analytics (no setup needed)

Events are stored in the `article_events` table (created automatically on first use; the SQL is also in `db/analytics.sql`).

- **Click**: a visitor opened an article from the blog list.
- **View**: the article page was opened (once per article per browser session).
- **Read**: the visitor scrolled through 70% of the article and kept the tab visible for at least 15 seconds. Sent when they leave the page, together with the active reading time.
- Visits by the signed-in admin and known bots are not counted. No cookies or visitor ids are stored; only `sessionStorage` is used to avoid double counting.

Thresholds live in `src/lib/track.js`.

## Security notes

- `middleware.ts` now lives in `src/middleware.ts` (Next.js ignores a root-level file when a `src/` folder exists, so it was not running before). It protects `/admin/*` and `/api/admin/*`.
- `POST` / `PUT` / `DELETE` on `/api/articles` now require the admin session. `GET` stays public for the blog.
- `/api/track` is public by design; it validates input, drops unknown article ids, ignores bots and rate-limits per IP.
