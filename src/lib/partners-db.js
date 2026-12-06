import { sql } from "@vercel/postgres";

/**
 * Partners shown in the "Συνεργασίες" logo slider, stored in Postgres.
 *
 * Every function takes an optional `db` tagged-template function (defaults to
 * `@vercel/postgres`' `sql`) so the queries can be exercised against any
 * Postgres engine in tests.
 *
 * Reading never creates anything: until the table exists (it is created the
 * first time the admin opens the Partners tab) the public site shows the
 * original hard-coded list, so nothing changes before that.
 */

export const DEFAULT_PARTNERS = [
  {
    name: "Παιδικά Χωριά SOS",
    logoUrl: "https://i.ibb.co/wZw2rFQs/PXSOS.jpg",
    websiteUrl: "https://sos-villages.gr/",
  },
  {
    name: "ΙΚΒΚΚ",
    logoUrl: "https://i.ibb.co/KYbBGHF/IKBKK-1.jpg",
    websiteUrl: "https://www.cvf.gr/",
  },
  {
    name: "Οδηγός της Πόλης μας",
    logoUrl: "https://i.ibb.co/h1Mxbccc/OTPM.jpg",
    websiteUrl: "https://www.facebook.com/odigostispolis",
  },
  {
    name: "Mindworks Lab",
    logoUrl: "https://mindworkslab.org/wp-content/uploads/2022/11/site-logo.jpg",
    websiteUrl: "https://mindworkslab.org/",
  },
  {
    name: "ΣΕΓΕ",
    logoUrl: "https://sege.gr/wp-content/uploads/2023/05/logo-1.png",
    websiteUrl: "https://sege.gr/",
  },
].map((partner, index) => ({ id: `default-${index}`, ...partner }));

export const MAX_PARTNERS = 60;


const toPartner = (row) => ({
  id: String(row.id),
  name: row.name,
  logoUrl: row.logoUrl,
  websiteUrl: row.websiteUrl || null,
});

let schemaPromise = null;

/**
 * Creates the table on first use and fills it with the original partners, but
 * only when it is brand new, so partners the admin deletes never come back.
 */
export function ensureSchema(db = sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const { rows } = await db`SELECT to_regclass('public.partners') AS table_name`;
      const isNew = !rows[0]?.table_name;
      await db`
        CREATE TABLE IF NOT EXISTS partners (
          id          BIGSERIAL PRIMARY KEY,
          name        TEXT    NOT NULL,
          logo_url    TEXT    NOT NULL,
          website_url TEXT,
          position    INTEGER NOT NULL DEFAULT 0,
          created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      if (isNew) {
        for (const [index, partner] of DEFAULT_PARTNERS.entries()) {
          await db`
            INSERT INTO partners (name, logo_url, website_url, position)
            VALUES (${partner.name}, ${partner.logoUrl}, ${partner.websiteUrl}, ${index})
          `;
        }
      }
    })().catch((error) => {
      schemaPromise = null; // retry on the next request
      throw error;
    });
  }
  return schemaPromise;
}

async function selectAll(db) {
  const { rows } = await db`
    SELECT id, name, logo_url AS "logoUrl", website_url AS "websiteUrl"
    FROM partners
    ORDER BY position ASC, id ASC
  `;
  return rows.map(toPartner);
}

/** For the public pages. Falls back to the original list if the table is missing or unreachable. */
export async function listPartners(db = sql) {
  try {
    return await selectAll(db);
  } catch (error) {
    if (error?.code !== "42P01") console.error("Could not load partners:", error);
    return DEFAULT_PARTNERS;
  }
}

/** For the admin tab: creates the table if needed and throws on real errors. */
export async function listPartnersForAdmin(db = sql) {
  await ensureSchema(db);
  return selectAll(db);
}

export async function createPartner({ name, logoUrl, websiteUrl }, db = sql) {
  await ensureSchema(db);
  const { rows: count } = await db`SELECT COUNT(*)::int AS total FROM partners`;
  if (count[0].total >= MAX_PARTNERS) {
    const error = new Error(`You can add at most ${MAX_PARTNERS} partners.`);
    error.status = 400;
    throw error;
  }
  const { rows } = await db`
    INSERT INTO partners (name, logo_url, website_url, position)
    VALUES (
      ${name}, ${logoUrl}, ${websiteUrl},
      (SELECT COALESCE(MAX(position), -1) + 1 FROM partners)
    )
    RETURNING id, name, logo_url AS "logoUrl", website_url AS "websiteUrl"
  `;
  return toPartner(rows[0]);
}

export async function updatePartner(id, { name, logoUrl, websiteUrl }, db = sql) {
  await ensureSchema(db);
  const { rows } = await db`
    UPDATE partners
    SET name = ${name}, logo_url = ${logoUrl}, website_url = ${websiteUrl}
    WHERE id = ${id}::bigint
    RETURNING id, name, logo_url AS "logoUrl", website_url AS "websiteUrl"
  `;
  return rows[0] ? toPartner(rows[0]) : null;
}

export async function deletePartner(id, db = sql) {
  await ensureSchema(db);
  const { rows } = await db`DELETE FROM partners WHERE id = ${id}::bigint RETURNING id`;
  return rows.length > 0;
}

/** Swaps a partner with its neighbour. direction: "up" | "down". Returns the new order. */
export async function movePartner(id, direction, db = sql) {
  await ensureSchema(db);
  const list = await selectAll(db);
  const index = list.findIndex((partner) => partner.id === String(id));
  if (index === -1) return null;
  const target = direction === "up" ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) return list;

  [list[index], list[target]] = [list[target], list[index]];
  for (const [position, partner] of list.entries()) {
    await db`UPDATE partners SET position = ${position} WHERE id = ${partner.id}::bigint`;
  }
  return list;
}
