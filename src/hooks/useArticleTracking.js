"use client";

import { useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  READ_MIN_SECONDS,
  READ_SCROLL_THRESHOLD,
  hasMark,
  sendArticleEvent,
  setMark,
} from "@/lib/track";

/**
 * Returns `track(articleId, type)` for list-level events (clicks).
 * Does nothing while the session is loading or when the visitor is the
 * signed-in admin, so previewing articles doesn't skew the numbers.
 */
export function useArticleTracker() {
  const { status } = useSession();
  const enabled = status === "unauthenticated";

  const track = useCallback(
    (articleId, type) => {
      if (enabled) sendArticleEvent(articleId, type);
    },
    [enabled]
  );

  return { track, enabled };
}

/**
 * Tracks a view when the article opens and a "read" when the visitor really
 * read it. The read event is sent when they leave (tab hidden / page closed /
 * navigated away) so it can carry the total active reading time.
 */
export function useArticleReadTracking(articleId, articleRef) {
  const { enabled } = useArticleTracker();

  useEffect(() => {
    if (!enabled || !articleId) return;

    const viewKey = `ti:view:${articleId}`;
    const readKey = `ti:read:${articleId}`;

    if (!hasMark(viewKey)) {
      setMark(viewKey);
      sendArticleEvent(articleId, "view");
    }
    if (hasMark(readKey)) return; // already counted as read in this session

    let activeSeconds = 0;
    let maxProgress = 0;
    let sent = false;

    const measureProgress = () => {
      const el = articleRef?.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.height) return;
      const reached = Math.min(rect.height, Math.max(0, window.innerHeight - rect.top));
      maxProgress = Math.max(maxProgress, reached / rect.height);
    };

    const qualifies = () =>
      maxProgress >= READ_SCROLL_THRESHOLD && activeSeconds >= READ_MIN_SECONDS;

    const flush = () => {
      if (sent) return;
      measureProgress();
      if (!qualifies()) return;
      sent = true;
      setMark(readKey);
      sendArticleEvent(articleId, "read", activeSeconds);
    };

    const tick = setInterval(() => {
      if (document.visibilityState === "visible") activeSeconds += 1;
      measureProgress();
    }, 1000);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };

    measureProgress();
    window.addEventListener("scroll", measureProgress, { passive: true });
    window.addEventListener("resize", measureProgress);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);

    return () => {
      clearInterval(tick);
      window.removeEventListener("scroll", measureProgress);
      window.removeEventListener("resize", measureProgress);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush(); // navigating to another page inside the app
    };
  }, [enabled, articleId, articleRef]);
}
