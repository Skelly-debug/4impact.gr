"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Small fetch hook for the admin API routes.
 * - `enabled: false` skips the request (data stays null).
 * - `refreshMs` re-fetches quietly on an interval (no loading flash).
 * - On a non-2xx response `error` holds the message from `{ error }`.
 */
export function useAdminFetch(url, { enabled = true, refreshMs = 0 } = {}) {
  const [state, setState] = useState({ data: null, error: null, loading: enabled });
  const requestId = useRef(0);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      const id = ++requestId.current;
      if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const response = await fetch(url, { cache: "no-store" });
        const body = await response.json().catch(() => ({}));
        if (id !== requestId.current) return;
        if (!response.ok) {
          setState({ data: null, error: body.error || `Request failed (${response.status})`, loading: false });
        } else {
          setState({ data: body, error: null, loading: false });
        }
      } catch (error) {
        if (id !== requestId.current) return;
        setState((s) => ({ data: silent ? s.data : null, error: "Network error", loading: false }));
      }
    },
    [url]
  );

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, error: null, loading: false });
      return;
    }
    load();
    if (!refreshMs) return;
    const timer = setInterval(() => load({ silent: true }), refreshMs);
    return () => {
      clearInterval(timer);
      requestId.current++;
    };
  }, [enabled, load, refreshMs]);

  return { ...state, reload: load };
}
