import { NextResponse } from "next/server";
import { EVENT_TYPES, recordEvent } from "@/lib/analytics-db";
import { getClientIp, hit } from "@/lib/rate-limit";

// Public endpoint used by the blog to report article clicks / views / reads.
// It stores no personal data: just the article id, the event type, and (for
// reads) how many seconds the page was actively open.

export const dynamic = "force-dynamic";

const BOT_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|monitor|uptime|curl|wget|python-requests/i;

// Light in-memory throttle per IP (best effort on serverless).
const LIMIT = { limit: 60, windowMs: 60 * 1000 };
const ARTICLE_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_BODY_BYTES = 1024;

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

    const ip = getClientIp(request.headers);
    if (!hit(`track:${ip}`, LIMIT)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const declaredLength = Number(request.headers.get("content-length") || 0);
    if (declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const body = await request.json().catch(() => null);
    const articleId = typeof body?.articleId === "string" ? body.articleId.trim() : "";
    const type = body?.type;

    if (!ARTICLE_ID_RE.test(articleId) || !EVENT_TYPES.includes(type)) {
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
