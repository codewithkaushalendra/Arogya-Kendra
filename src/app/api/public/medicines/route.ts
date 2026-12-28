import { NextRequest, NextResponse } from "next/server";
import { listMedicines } from "@/lib/store";
import type { StockStatus } from "@/lib/types";

const ALLOWED_STATUS = new Set(["all", "in_stock", "limited", "out_of_stock"]);
const ALLOWED_SORT = new Set(["name", "updated", "stock", "mrp_asc", "mrp_desc"]);

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const rawStatus = sp.get("status") || "all";
  const rawSort = sp.get("sort") || "name";

  try {
    const result = await listMedicines({
      q: sp.get("q") || undefined,
      category: sp.get("category") || undefined,
      status: (ALLOWED_STATUS.has(rawStatus) ? rawStatus : "all") as StockStatus | "all",
      sort: (ALLOWED_SORT.has(rawSort) ? rawSort : "name") as
        | "name"
        | "updated"
        | "stock"
        | "mrp_asc"
        | "mrp_desc",
      page: Number(sp.get("page") || 1),
      limit: Number(sp.get("limit") || 20),
      includeArchived: false,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Public medicines error:", error);
    return NextResponse.json(
      { error: "Unable to load medicines." },
      { status: 500 }
    );
  }
}
