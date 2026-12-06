// Shared by the API, the admin editor and the public blog.

export const MAX_TAGS = 8;
export const MAX_TAG_LENGTH = 30;

/** Cleans one tag: no #, commas or control characters, single spaces, max length. */
export function cleanTag(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f<>,;#]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TAG_LENGTH)
    .trim();
}

/** Lower-cases and strips accents/final sigma so "Επικοινωνία" matches "επικοινωνια". */
export function foldText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/ς/g, "σ");
}

/** Cleans a list: drops empties and case-insensitive duplicates, caps the count. */
export function normalizeTags(input) {
  const list = Array.isArray(input) ? input : typeof input === "string" ? input.split(",") : [];
  const seen = new Set();
  const result = [];
  for (const raw of list) {
    const tag = cleanTag(raw);
    const key = foldText(tag);
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    result.push(tag);
    if (result.length >= MAX_TAGS) break;
  }
  return result;
}
