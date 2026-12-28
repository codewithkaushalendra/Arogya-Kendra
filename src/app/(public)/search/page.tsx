import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Search } from "lucide-react";
import { MedicineInventoryView } from "@/components/public/MedicineInventoryView";
import { getPharmacyProfile, listMedicines } from "@/lib/store";
import type { StockStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "Medicine Search",
  description:
    "Search medicines by name, brand, generic salt composition, manufacturer, or category.",
};

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    status?: string;
    sort?: string;
    page?: string;
  }>;
}

async function SearchContent({ searchParams }: SearchPageProps) {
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
      <header className="space-y-2 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          <Search className="h-4 w-4" aria-hidden="true" />
          Quick Lookup
        </div>
        <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Search Medicines
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
          Find medicines stocked at {pharmacy.name} by brand name, generic salt composition, manufacturer, or category.
        </p>
      </header>

      <MedicineInventoryView
        initialData={inventory}
        whatsapp={pharmacy.whatsapp}
        storeName={pharmacy.name}
        focusSearch
      />
    </div>
  );
}

export default function SearchPage(props: SearchPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[var(--ink-muted)]">
          Loading medicine search…
        </div>
      }
    >
      <SearchContent searchParams={props.searchParams} />
    </Suspense>
  );
}
