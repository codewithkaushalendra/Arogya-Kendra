import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { unauthorizedResponse } from "@/lib/auth";
import {
  getAuthenticatedAdmin,
  getDrugLicense,
  getPharmacist,
  updateDrugLicense,
  updatePharmacist,
} from "@/lib/store";
import { drugLicenseSchema, pharmacistSchema } from "@/lib/validation";

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  const [license, pharmacist] = await Promise.all([
    getDrugLicense(),
    getPharmacist(),
  ]);
  return NextResponse.json({ license, pharmacist });
}

export async function PUT(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  let body: { section?: string; data?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  try {
    if (body.section === "license") {
      const parsed = drugLicenseSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: parsed.error.issues[0]?.message || "Invalid drug license data.",
            issues: parsed.error.flatten().fieldErrors,
          },
          { status: 400 }
        );
      }
      const license = await updateDrugLicense(parsed.data, auth.user.email);
      revalidatePath("/");
      revalidatePath("/drug-license");
      return NextResponse.json({ license });
    }

    if (body.section === "pharmacist") {
      const parsed = pharmacistSchema.safeParse(body.data);
      if (!parsed.success) {
        return NextResponse.json(
          {
            error: parsed.error.issues[0]?.message || "Invalid pharmacist data.",
            issues: parsed.error.flatten().fieldErrors,
          },
          { status: 400 }
        );
      }
      const pharmacist = await updatePharmacist(parsed.data, auth.user.email);
      revalidatePath("/");
      revalidatePath("/pharmacist");
      return NextResponse.json({ pharmacist });
    }

    return NextResponse.json(
      { error: "Specify section as 'license' or 'pharmacist'." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Compliance update error:", error);
    return NextResponse.json(
      { error: "Unable to save record." },
      { status: 500 }
    );
  }
}
