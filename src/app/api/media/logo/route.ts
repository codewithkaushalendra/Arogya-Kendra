import { NextResponse, connection } from "next/server";
import { getLogoAsset } from "@/lib/store";

export async function GET() {
  await connection();
  try {
    const logo = await getLogoAsset();
    if (!logo) {
      return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(new Uint8Array(logo.data), {
      status: 200,
      headers: {
        "Content-Type": logo.contentType,
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Logo read error:", error);
    return new NextResponse(null, { status: 404 });
  }
}
