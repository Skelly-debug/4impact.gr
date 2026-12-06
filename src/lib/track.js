// Client-side helpers for first-party blog analytics (see /api/track).
// No cookies and no persistent visitor id: only sessionStorage is used, to
// avoid counting the same article twice in one browsing session.

const ENDPOINT = "/api/track";

// An article counts as "read" when the visitor scrolled at least this far
// through it AND kept the tab visible for at least this long.
export const READ_SCROLL_THRESHOLD = 0.7;
export const READ_MIN_SECONDS = 15;

export function sendArticleEvent(articleId, type, durationSeconds) {
  if (typeof window === "undefined" || !articleId) return;

  const payload = JSON.stringify({
    articleId: String(articleId),
    type,
    ...(Number.isFinite(durationSeconds) ? { durationSeconds } : {}),
  });

  try {
    if (navigator.sendBeacon) {
      const queued = navigator.sendBeacon(
        ENDPOINT,
        new Blob([payload], { type: "application/json" })
      );
      if (queued) return;
    }
  } catch {
    // fall back to fetch below
  }

  fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

export function hasMark(key) {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function setMark(key) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // storage unavailable (private mode): fine, we just can't de-duplicate
  }
}
