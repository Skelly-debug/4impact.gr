export const SITE_URL = "https://www.4impact.gr";
export const DEFAULT_OG_IMAGE = { url: "/og-default.png", width: 1200, height: 630, alt: "4Impact Communications" };
export const SITE_NAME = "4Impact Communications";
export const SITE_DESCRIPTION =
  "Η 4Impact Communications σχεδιάζει στρατηγική επικοινωνίας, περιεχόμενο, σχέσεις με τα ΜΜΕ και διαχείριση κρίσεων με πραγματικό αντίκτυπο.";

// Turns a stored image path or URL into an absolute URL (for social previews).
export function absoluteUrl(value) {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}
