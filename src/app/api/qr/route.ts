import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getPublicBaseUrl } from "@/lib/env";
import { getPharmacyProfile } from "@/lib/store";
import { isSafeHttpUrl } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const format = sp.get("format") === "svg" ? "svg" : "png";
  const download = sp.get("download") === "1";
  const size = Math.min(1024, Math.max(160, Number(sp.get("size") || 512)));
  const requestedUrl = sp.get("url")?.trim();

  let targetUrl = "";
  if (requestedUrl && isSafeHttpUrl(requestedUrl)) {
    targetUrl = requestedUrl;
  } else {
    const profile = await getPharmacyProfile().catch(() => null);
    targetUrl =
      profile?.publicSiteUrl?.trim() ||
      getPublicBaseUrl(req.nextUrl.origin);
  }

  try {
    if (format === "svg") {
      const svg = await QRCode.toString(targetUrl, {
        type: "svg",
        margin: 2,
        width: size,
        color: {
          dark: "#0a3d2f",
          light: "#ffffff",
        },
        errorCorrectionLevel: "M",
      });
      return new NextResponse(svg, {
        status: 200,
        headers: {
          "Content-Type": "image/svg+xml; charset=utf-8",
          "Cache-Control": "public, max-age=300",
          ...(download
            ? { "Content-Disposition": 'attachment; filename="pharmacy-qr-code.svg"' }
            : {}),
        },
      });
    }

    const buffer = await QRCode.toBuffer(targetUrl, {
      type: "png",
      margin: 2,
      width: size,
      color: {
        dark: "#0a3d2f",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=300",
        ...(download
          ? { "Content-Disposition": 'attachment; filename="pharmacy-qr-code.png"' }
          : {}),
      },
    });
  } catch (error) {
    console.error("QR generation error:", error);
    return NextResponse.json({ error: "Failed to generate QR code." }, { status: 500 });
  }
}
