import { randomBytes } from "crypto";
import { sql } from "@vercel/postgres";

/**
 * Uploaded images, stored in Postgres (`media`) so no extra service is needed.
 * They are resized in the browser before upload, so rows stay small.
 *
 * Every function takes an optional `db` tagged-template function (defaults to
 * `@vercel/postgres`' `sql`) so the queries can be tested against any Postgres.
 * Bytes travel as base64 text so this works the same with every driver.
 */

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // stays under the 4.5 MB request limit
export const MEDIA_ID_RE = /^[A-Za-z0-9_-]{6,32}$/;

let schemaPromise = null;

export function ensureSchema(db = sql) {
  if (!schemaPromise) {
    schemaPromise = db`
      CREATE TABLE IF NOT EXISTS media (
        id         TEXT PRIMARY KEY,
        mime       TEXT NOT NULL,
        data       BYTEA NOT NULL,
        size       INTEGER NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `.catch((error) => {
      schemaPromise = null; // retry on the next upload
      throw error;
    });
  }
  return schemaPromise;
}

/** Identifies the real image type from the first bytes (the file name and the
 *  declared type are not trusted). SVG is deliberately not accepted. */
export function detectImageType(bytes) {
  const b = bytes;
  if (b.length < 12) return null;
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
  if (
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function saveImage({ mime, bytes }, db = sql) {
  await ensureSchema(db);
  const id = randomBytes(9).toString("base64url");
  await db`
    INSERT INTO media (id, mime, data, size)
    VALUES (${id}, ${mime}, decode(${bytes.toString("base64")}, 'base64'), ${bytes.length})
  `;
  return id;
}

/** Returns { mime, bytes } or null. A missing table simply means "not found". */
export async function getImage(id, db = sql) {
  try {
    const { rows } = await db`
      SELECT mime, encode(data, 'base64') AS b64 FROM media WHERE id = ${id}
    `;
    if (!rows[0]) return null;
    return { mime: rows[0].mime, bytes: Buffer.from(rows[0].b64, "base64") };
  } catch (error) {
    if (error?.code === "42P01") return null;
    throw error;
  }
}
