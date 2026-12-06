// Browser-side helper: shrinks a picture and uploads it to the admin API.
// Returns the public URL (for example "/media/Ab3dE_x9Zk1Q").

const MAX_SIDE = 1920;
const LIMIT_BYTES = 4 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

const toBlob = (canvas, type, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, quality));

async function shrink(file) {
  // Animated GIFs would lose their animation on a canvas, so they go as they are.
  if (file.type === "image/gif") return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  // Already small enough: keep the original so nothing is re-compressed needlessly.
  if (scale === 1 && file.size <= 600 * 1024) {
    bitmap.close?.();
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  let blob = await toBlob(canvas, "image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", 0.85);
  return blob && blob.size < file.size ? blob : file;
}

export function validateImageFile(file) {
  if (!file || !TYPES.includes(file.type)) return "Please choose a PNG, JPEG, WebP or GIF image.";
  return null;
}

export async function uploadImage(file) {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);

  const prepared = await shrink(file);
  if (prepared.size > LIMIT_BYTES) throw new Error("That image is too large (max 4 MB).");

  const form = new FormData();
  form.append("file", prepared, file.name || "image");
  const response = await fetch("/api/admin/media", { method: "POST", body: form });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Could not upload the image.");
  return data.url;
}
