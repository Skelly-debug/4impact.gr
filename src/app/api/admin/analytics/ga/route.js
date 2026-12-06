import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { describeGaError, getGaOverview, getGaStatus } from "@/lib/ga";

export const dynamic = "force-dynamic";

const ALLOWED_RANGES = [7, 30, 90];

export async function GET(request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const status = getGaStatus();
  if (!status.configured) {
    return NextResponse.json({ configured: false, missing: status.missing });
  }

  const requested = parseInt(new URL(request.url).searchParams.get("days") || "30", 10);
  const days = ALLOWED_RANGES.includes(requested) ? requested : 30;

  try {
    const data = await getGaOverview(days);
    return NextResponse.json(
      { configured: true, ...data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Error loading Google Analytics data:", error);
    return NextResponse.json(
      { configured: true, error: describeGaError(error) },
      { status: 502 }
    );
  }
}
