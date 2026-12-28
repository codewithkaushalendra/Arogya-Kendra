import { NextRequest, NextResponse } from "next/server";
import { unauthorizedResponse } from "@/lib/auth";
import { getAuthenticatedAdmin, listActivity } from "@/lib/store";

export async function GET(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  const sp = req.nextUrl.searchParams;
  const limit = Number(sp.get("limit") || 100);
  const entityType = sp.get("entityType") || "all";

  try {
    const items = await listActivity(limit, entityType);
    return NextResponse.json({ items });
  } catch (error) {
    console.error("Admin activity error:", error);
    return NextResponse.json(
      { error: "Unable to load activity history." },
      { status: 500 }
    );
  }
}
