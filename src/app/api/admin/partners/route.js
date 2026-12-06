import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  createPartner,
  deletePartner,
  listPartnersForAdmin,
  movePartner,
  updatePartner,
} from "@/lib/partners-db";

export const dynamic = "force-dynamic";

// Admin-only CRUD for the partner logos (also guarded by the middleware).

const NO_STORE = { "Cache-Control": "private, no-store" };
const json = (body, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session ? null : json({ error: "Unauthorized" }, 401);
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** Returns { value } with cleaned fields, or { error }. */
function parsePartner(body) {
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const logoUrl = typeof body?.logoUrl === "string" ? body.logoUrl.trim() : "";
  const websiteUrl = typeof body?.websiteUrl === "string" ? body.websiteUrl.trim() : "";

  if (!name || name.length > 120) return { error: "Name is required (max 120 characters)." };
  if (!logoUrl || logoUrl.length > 2000) return { error: "Logo URL is required." };
  if (!(isHttpUrl(logoUrl) || /^\/(?!\/)[^\s]*$/.test(logoUrl))) {
    return { error: "Logo URL must start with https:// (or / for a file on this site)." };
  }
  if (websiteUrl && (websiteUrl.length > 2000 || !isHttpUrl(websiteUrl))) {
    return { error: "Website must be a full link starting with https://." };
  }
  return { value: { name, logoUrl, websiteUrl: websiteUrl || null } };
}

const refreshPublicPages = () => {
  revalidatePath("/");
  revalidatePath("/about/who-we-are");
};

function failure(error, fallback) {
  if (error?.status) return json({ error: error.message }, error.status);
  console.error(fallback, error);
  return json({ error: fallback }, 500);
}

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    return json({ partners: await listPartnersForAdmin() });
  } catch (error) {
    return failure(error, "Failed to load partners");
  }
}

export async function POST(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { value, error } = parsePartner(await request.json().catch(() => null));
  if (error) return json({ error }, 400);
  try {
    const partner = await createPartner(value);
    refreshPublicPages();
    return json({ partner }, 201);
  } catch (err) {
    return failure(err, "Failed to add partner");
  }
}

export async function PUT(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!/^\d{1,18}$/.test(id)) return json({ error: "Invalid partner id." }, 400);
  const { value, error } = parsePartner(body);
  if (error) return json({ error }, 400);
  try {
    const partner = await updatePartner(id, value);
    if (!partner) return json({ error: "Partner not found." }, 404);
    refreshPublicPages();
    return json({ partner });
  } catch (err) {
    return failure(err, "Failed to update partner");
  }
}

// Reorder: { id, direction: "up" | "down" }
export async function PATCH(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  const id = String(body?.id ?? "");
  if (!/^\d{1,18}$/.test(id) || !["up", "down"].includes(body?.direction)) {
    return json({ error: "Invalid request." }, 400);
  }
  try {
    const partners = await movePartner(id, body.direction);
    if (!partners) return json({ error: "Partner not found." }, 404);
    refreshPublicPages();
    return json({ partners });
  } catch (err) {
    return failure(err, "Failed to reorder partners");
  }
}

export async function DELETE(request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^\d{1,18}$/.test(id)) return json({ error: "Invalid partner id." }, 400);
  try {
    const removed = await deletePartner(id);
    if (!removed) return json({ error: "Partner not found." }, 404);
    refreshPublicPages();
    return json({ success: true });
  } catch (err) {
    return failure(err, "Failed to delete partner");
  }
}
