// Display-only tidy-up for article titles: straight "quotes" become «quotes».
// The stored title is not changed.
export function prettyTitle(title) {
  return typeof title === "string" ? title.replace(/"([^"\n]+)"/g, "«$1»") : title;
}
