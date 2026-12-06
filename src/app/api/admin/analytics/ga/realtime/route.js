import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { describeGaError, getGaRealtime, getGaStatus } from "@/lib/ga";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const status = getGaStatus();
  if (!status.configured) {
    return NextResponse.json({ configured: false, missing: status.missing });
  }

  try {
    const data = await getGaRealtime();
    return NextResponse.json(
      { configured: true, ...data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Error loading Google Analytics realtime data:", error);
    return NextResponse.json(
      { configured: true, error: describeGaError(error) },
      { status: 502 }
    );
  }
}
