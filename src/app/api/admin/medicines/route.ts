import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { unauthorizedResponse } from "@/lib/auth";
import {
  createMedicine,
  getAuthenticatedAdmin,
  listMedicines,
} from "@/lib/store";
import type { StockStatus } from "@/lib/types";
import { medicineSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  const sp = req.nextUrl.searchParams;
  const status = sp.get("status") || "all";
  const view = sp.get("view") || "active"; // active | archived | all
  const sort = sp.get("sort") || "updated";

  try {
    const result = await listMedicines({
      q: sp.get("q") || undefined,
      category: sp.get("category") || undefined,
      status: status as StockStatus | "all",
      includeArchived: view === "all",
      onlyArchived: view === "archived",
      sort: sort as "name" | "updated" | "stock" | "mrp_asc" | "mrp_desc",
      page: Number(sp.get("page") || 1),
      limit: Number(sp.get("limit") || 50),
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Admin list medicines error:", error);
    return NextResponse.json(
      { error: "Unable to load medicines." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = medicineSchema.safeParse(body);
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
    const created = await createMedicine(parsed.data, auth.user.email);
    revalidatePath("/");
    revalidatePath("/stock");
    revalidatePath("/search");
    return NextResponse.json({ medicine: created }, { status: 201 });
  } catch (error) {
    console.error("Admin create medicine error:", error);
    return NextResponse.json(
      { error: "Unable to create medicine record." },
      { status: 500 }
    );
  }
}
