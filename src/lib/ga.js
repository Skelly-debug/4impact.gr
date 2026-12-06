import { BetaAnalyticsDataClient } from "@google-analytics/data";

/**
 * Google Analytics 4 Data API wrapper (server-side only).
 *
 * Required env vars:
 *   GA_PROPERTY_ID            numeric GA4 property id (NOT the G-XXXX measurement id)
 *   GA_CLIENT_EMAIL           service account e-mail
 *   GA_PRIVATE_KEY            service account private key ("\n" escapes are fine)
 * or, instead of the e-mail + key pair:
 *   GA_SERVICE_ACCOUNT_JSON   the whole service-account JSON key file as a string
 */

const TIMEZONE = "Europe/Athens";

function readConfig() {
  const propertyId = (process.env.GA_PROPERTY_ID || "").trim().replace(/^properties\//, "");
  let clientEmail = process.env.GA_CLIENT_EMAIL;
  let privateKey = process.env.GA_PRIVATE_KEY;

  if (process.env.GA_SERVICE_ACCOUNT_JSON) {
    try {
      const parsed = JSON.parse(process.env.GA_SERVICE_ACCOUNT_JSON);
      clientEmail = parsed.client_email || clientEmail;
      privateKey = parsed.private_key || privateKey;
    } catch {
      // fall through: reported as missing below
    }
  }
  if (privateKey) privateKey = privateKey.replace(/\\n/g, "\n");

  const missing = [];
  if (!propertyId) missing.push("GA_PROPERTY_ID");
  if (!clientEmail) missing.push("GA_CLIENT_EMAIL (or GA_SERVICE_ACCOUNT_JSON)");
  if (!privateKey) missing.push("GA_PRIVATE_KEY (or GA_SERVICE_ACCOUNT_JSON)");

  return { propertyId, clientEmail, privateKey, missing };
}

export function getGaStatus() {
  const { missing } = readConfig();
  return { configured: missing.length === 0, missing };
}

let client = null;
let clientKey = null;

function getClient({ clientEmail, privateKey }) {
  const key = `${clientEmail}:${privateKey?.length}`;
  if (!client || clientKey !== key) {
    client = new BetaAnalyticsDataClient({
      credentials: { client_email: clientEmail, private_key: privateKey },
    });
    clientKey = key;
  }
  return client;
}

// Small in-memory cache so refreshing the dashboard doesn't burn GA quota.
const cache = new Map();
async function cached(key, ttlMs, loader) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await loader();
  cache.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}

const metricNumber = (row, index) => Number(row?.metricValues?.[index]?.value ?? 0);
const dim = (row, index = 0) => row?.dimensionValues?.[index]?.value ?? "";

/** Local (Athens) calendar date `offset` days from today as YYYY-MM-DD. */
function athensDate(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export async function getGaOverview(days) {
  const config = readConfig();
  if (config.missing.length) {
    const error = new Error("Google Analytics is not configured");
    error.code = "NOT_CONFIGURED";
    throw error;
  }

  return cached(`overview:${days}`, 5 * 60 * 1000, async () => {
    const analytics = getClient(config);
    const property = `properties/${config.propertyId}`;

    const current = { startDate: `${days - 1}daysAgo`, endDate: "today" };
    const previous = { startDate: `${2 * days - 1}daysAgo`, endDate: `${days}daysAgo` };

    const [totals, daily, devices, channels, pages, countries] = await Promise.all([
      analytics.runReport({
        property,
        dateRanges: [current, previous],
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
          { name: "averageSessionDuration" },
        ],
      }),
      analytics.runReport({
        property,
        dateRanges: [current],
        dimensions: [{ name: "date" }],
        metrics: [{ name: "activeUsers" }, { name: "sessions" }, { name: "screenPageViews" }],
        orderBys: [{ dimension: { dimensionName: "date" } }],
      }),
      analytics.runReport({
        property,
        dateRanges: [current],
        dimensions: [{ name: "deviceCategory" }],
        metrics: [{ name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
      }),
      analytics.runReport({
        property,
        dateRanges: [current],
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: [{ name: "sessions" }],
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 6,
      }),
      analytics.runReport({
        property,
        dateRanges: [current],
        dimensions: [{ name: "pagePath" }],
        metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 8,
      }),
      analytics.runReport({
        property,
        dateRanges: [current],
        dimensions: [{ name: "country" }],
        metrics: [{ name: "activeUsers" }],
        orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
        limit: 6,
      }),
    ]).then((responses) => responses.map(([response]) => response));

    // Totals: with two date ranges GA adds a "dateRange" dimension to each row.
    const readTotals = (rangeName) => {
      const row = (totals.rows || []).find((r) => dim(r) === rangeName);
      return {
        users: metricNumber(row, 0),
        sessions: metricNumber(row, 1),
        pageViews: metricNumber(row, 2),
        avgSessionSeconds: metricNumber(row, 3),
      };
    };

    // Daily series, with zero-filled gaps.
    const byDate = new Map(
      (daily.rows || []).map((row) => [
        dim(row),
        { users: metricNumber(row, 0), sessions: metricNumber(row, 1), pageViews: metricNumber(row, 2) },
      ])
    );
    const series = [];
    for (let i = days - 1; i >= 0; i--) {
      const iso = athensDate(-i);
      const key = iso.replaceAll("-", "");
      series.push({ day: iso, ...(byDate.get(key) || { users: 0, sessions: 0, pageViews: 0 }) });
    }

    return {
      days,
      totals: { ...readTotals("date_range_0"), previous: readTotals("date_range_1") },
      daily: series,
      devices: (devices.rows || []).map((row) => ({ name: dim(row), users: metricNumber(row, 0) })),
      channels: (channels.rows || []).map((row) => ({ name: dim(row), sessions: metricNumber(row, 0) })),
      topPages: (pages.rows || []).map((row) => ({
        path: dim(row),
        pageViews: metricNumber(row, 0),
        users: metricNumber(row, 1),
      })),
      countries: (countries.rows || []).map((row) => ({ name: dim(row), users: metricNumber(row, 0) })),
    };
  });
}

/** Active users in the last 30 minutes, with a per-minute breakdown. */
export async function getGaRealtime() {
  const config = readConfig();
  if (config.missing.length) {
    const error = new Error("Google Analytics is not configured");
    error.code = "NOT_CONFIGURED";
    throw error;
  }

  return cached("realtime", 20 * 1000, async () => {
    const analytics = getClient(config);
    const property = `properties/${config.propertyId}`;

    const [[perMinute], [total]] = await Promise.all([
      analytics.runRealtimeReport({
        property,
        dimensions: [{ name: "minutesAgo" }],
        metrics: [{ name: "activeUsers" }],
      }),
      analytics.runRealtimeReport({
        property,
        metrics: [{ name: "activeUsers" }],
      }),
    ]);

    // minutesAgo "00" = now … "29" = 29 minutes ago. Return oldest → newest.
    const minutes = new Array(30).fill(0);
    for (const row of perMinute.rows || []) {
      const ago = parseInt(dim(row), 10);
      if (ago >= 0 && ago < 30) minutes[29 - ago] = metricNumber(row, 0);
    }

    return {
      activeUsers: metricNumber(total.rows?.[0], 0),
      minutes,
    };
  });
}

/** Turns a GA client error into something the admin UI can show. */
export function describeGaError(error) {
  const message = String(error?.details || error?.message || error);
  if (error?.code === 7 || /PERMISSION_DENIED|permission/i.test(message)) {
    return "Google rejected the request: the service account doesn't have access to this GA4 property. Add its e-mail as a Viewer in GA4 → Admin → Property access management.";
  }
  if (error?.code === 3 || /INVALID_ARGUMENT|not a valid/i.test(message)) {
    return "Google rejected the request: check that GA_PROPERTY_ID is the numeric property id (GA4 → Admin → Property details), not the G-XXXXXXX measurement id.";
  }
  if (/has not been used in project|accessNotConfigured|SERVICE_DISABLED/i.test(message)) {
    return "The Google Analytics Data API is not enabled for the service account's Google Cloud project. Enable \"Google Analytics Data API\" in the Cloud console.";
  }
  if (/DECODER|PEM|private key|unsupported/i.test(message)) {
    return "The service account private key could not be read. Check GA_PRIVATE_KEY (keep the BEGIN/END lines and the \\n line breaks).";
  }
  return message;
}
