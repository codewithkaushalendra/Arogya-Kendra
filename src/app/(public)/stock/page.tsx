import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { CalendarClock, PackageCheck } from "lucide-react";
import { MedicineInventoryView } from "@/components/public/MedicineInventoryView";
import { formatISTDateTime } from "@/lib/format";
import { getPharmacyProfile, listMedicines } from "@/lib/store";
import type { StockStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Medicine Stock",
  description:
    "Browse indicative medicine availability with generic salt names, strength, pack size, manufacturer, MRP, and last updated date.",
};

interface StockPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    status?: string;
    sort?: string;
    page?: string;
  }>;
}

async function StockContent({ searchParams }: StockPageProps) {
  await connection();
  const sp = await searchParams;
  const [pharmacy, inventory] = await Promise.all([
    getPharmacyProfile(),
    listMedicines({
      q: sp.q || undefined,
      category: sp.category || undefined,
      status: (sp.status as StockStatus | "all") || "all",
      sort:
        (sp.sort as "name" | "updated" | "stock" | "mrp_asc" | "mrp_desc") ||
        "name",
      page: Number(sp.page || 1),
      limit: 20,
      includeArchived: false,
    }),
  ]);

  if (!pharmacy) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
            <PackageCheck className="h-4 w-4" aria-hidden="true" />
            Public Inventory Listing
          </div>
          <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
            Medicine Stock Availability
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-[var(--ink-secondary)]">
            Check listed medicines, generic salts, pack sizes, indicative availability, and MRP before visiting {pharmacy.name}. No online ordering or payment is available on this website.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--ink-secondary)] tabular-nums">
          <CalendarClock className="h-4 w-4 text-[var(--brand)] shrink-0" aria-hidden="true" />
          <span>
            Last stock check:{" "}
            <strong className="text-[var(--ink-primary)]">
              {formatISTDateTime(pharmacy.lastStockUpdatedAt)}
            </strong>
          </span>
        </div>
      </header>

      <MedicineInventoryView
        initialData={inventory}
        whatsapp={pharmacy.whatsapp}
        storeName={pharmacy.name}
      />

      <p className="text-xs text-[var(--ink-muted)] leading-relaxed border-t border-[var(--border-subtle)] pt-5">
        Note: Stock levels fluctuate throughout the day as customers visit the counter. Always confirm availability and exact batch MRP directly at the store. Prescription-only medicines are dispensed strictly in person in accordance with applicable rules.
      </p>
    </div>
  );
}

export default function StockPage(props: StockPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[var(--ink-muted)]">
          Loading medicine inventory…
        </div>
      }
    >
      <StockContent searchParams={props.searchParams} />
    </Suspense>
  );
}
