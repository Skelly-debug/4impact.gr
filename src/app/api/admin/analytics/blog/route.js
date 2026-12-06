import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getBlogStats } from "@/lib/analytics-db";

export const dynamic = "force-dynamic";

const ALLOWED_RANGES = [7, 30, 90];

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const requested = parseInt(new URL(request.url).searchParams.get("days") || "30", 10);
  const days = ALLOWED_RANGES.includes(requested) ? requested : 30;

  try {
    const stats = await getBlogStats(days);
    return NextResponse.json(stats, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Error loading blog analytics:", error);
    return NextResponse.json({ error: "Failed to load blog analytics" }, { status: 500 });
  }
}
