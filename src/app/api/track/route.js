import { NextResponse } from "next/server";
import { EVENT_TYPES, recordEvent } from "@/lib/analytics-db";

// Public endpoint used by the blog to report article clicks / views / reads.
// It stores no personal data: just the article id, the event type, and (for
// reads) how many seconds the page was actively open.

export const dynamic = "force-dynamic";

const BOT_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|monitor|uptime|curl|wget|python-requests/i;

// Light in-memory throttle per IP (best effort on serverless).
const WINDOW_MS = 60 * 1000;
const MAX_EVENTS_PER_WINDOW = 60;
const hits = new Map();

function allowed(ip) {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, entry] of hits) if (now - entry.start > WINDOW_MS) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || now - entry.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_EVENTS_PER_WINDOW;
}

const noContent = () => new NextResponse(null, { status: 204 });

export async function POST(request) {
  try {
    const userAgent = request.headers.get("user-agent") || "";
    if (!userAgent || BOT_PATTERN.test(userAgent)) return noContent();

    // Same-origin only.
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) {
          return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    if (!allowed(ip)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const articleId = typeof body?.articleId === "string" ? body.articleId.trim() : "";
    const type = body?.type;

    if (!articleId || articleId.length > 64 || !EVENT_TYPES.includes(type)) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    let durationSeconds = null;
    if (type === "read" && Number.isFinite(body?.durationSeconds)) {
      durationSeconds = Math.max(0, Math.min(Math.round(body.durationSeconds), 4 * 60 * 60));
    }

    await recordEvent({ articleId, type, durationSeconds });
    return noContent();
  } catch (error) {
    console.error("Error recording article event:", error);
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }
}
