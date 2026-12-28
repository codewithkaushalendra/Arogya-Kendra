import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { unauthorizedResponse } from "@/lib/auth";
import { ALLOWED_LOGO_TYPES, MAX_LOGO_BYTES } from "@/lib/constants";
import {
  getAuthenticatedAdmin,
  removeLogoAsset,
  saveLogoAsset,
} from "@/lib/store";

function hasValidMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  try {
    const formData = await req.formData();
    const file = formData.get("logo");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Select a PNG, JPEG, or WebP logo file." }, { status: 400 });
    }

    if (!(ALLOWED_LOGO_TYPES as readonly string[]).includes(file.type)) {
      return NextResponse.json(
        { error: "Only PNG, JPEG, and WebP images are permitted (SVG disabled for safety)." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_LOGO_BYTES) {
      return NextResponse.json(
        { error: "Logo image must be smaller than 2 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(buffer, file.type)) {
      return NextResponse.json(
        { error: "Uploaded file content does not match a valid image." },
        { status: 400 }
      );
    }

    const pharmacy = await saveLogoAsset(file.type, buffer, auth.user.email);
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    return NextResponse.json({ pharmacy });
  } catch (error) {
    console.error("Logo upload error:", error);
    return NextResponse.json(
      { error: "Unable to upload pharmacy logo." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  try {
    const pharmacy = await removeLogoAsset(auth.user.email);
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    return NextResponse.json({ pharmacy });
  } catch (error) {
    console.error("Logo delete error:", error);
    return NextResponse.json(
      { error: "Unable to remove logo." },
      { status: 500 }
    );
  }
}
