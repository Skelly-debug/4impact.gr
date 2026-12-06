import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { MAX_IMAGE_BYTES, detectImageType, saveImage } from "@/lib/media-db";

export const dynamic = "force-dynamic";

// Admin-only image upload (also guarded by the middleware). Body: multipart
// form data with a `file` field. Returns { url } to use in articles.
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No image received." }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "That image is too large (max 4 MB)." }, { status: 413 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = detectImageType(bytes);
    if (!mime) {
      return NextResponse.json({ error: "Please upload a PNG, JPEG, WebP or GIF image." }, { status: 415 });
    }

    const id = await saveImage({ mime, bytes });
    return NextResponse.json({ url: `/media/${id}` }, { status: 201 });
  } catch (error) {
    console.error("Image upload failed:", error);
    return NextResponse.json({ error: "Could not upload the image." }, { status: 500 });
  }
}
