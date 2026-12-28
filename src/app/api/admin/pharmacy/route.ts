import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { unauthorizedResponse } from "@/lib/auth";
import {
  getAuthenticatedAdmin,
  getPharmacyProfile,
  updatePharmacyProfile,
} from "@/lib/store";
import { pharmacyUpdateSchema } from "@/lib/validation";

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  const pharmacy = await getPharmacyProfile();
  return NextResponse.json({ pharmacy });
}

export async function PUT(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = pharmacyUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const pharmacy = await updatePharmacyProfile(parsed.data, auth.user.email);
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/contact");
    revalidatePath("/privacy-policy");
    revalidatePath("/disclaimer");
    return NextResponse.json({ pharmacy });
  } catch (error) {
    console.error("Update pharmacy error:", error);
    return NextResponse.json(
      { error: "Unable to save pharmacy information." },
      { status: 500 }
    );
  }
}
