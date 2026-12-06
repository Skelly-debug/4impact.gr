import { MEDIA_ID_RE, getImage } from "@/lib/media-db";

// Public: serves an uploaded image. Lives outside /api so crawlers (robots.txt
// disallows /api) can fetch the pictures used in articles.
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!MEDIA_ID_RE.test(id)) return new Response("Not found", { status: 404 });

  try {
    const image = await getImage(id);
    if (!image) return new Response("Not found", { status: 404 });
    return new Response(image.bytes, {
      headers: {
        "Content-Type": image.mime,
        "Content-Length": String(image.bytes.length),
        // The id never changes content, so browsers and CDNs can keep it forever.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Could not serve image:", error);
    return new Response("Error", { status: 500 });
  }
}
