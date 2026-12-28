import { NextResponse, connection } from "next/server";
import { getPublicOverview } from "@/lib/store";

export async function GET() {
  await connection();
  try {
    const data = await getPublicOverview();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Public overview error:", error);
    return NextResponse.json(
      { error: "Unable to load pharmacy overview." },
      { status: 500 }
    );
  }
}
