"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MessageCircle, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { MEDICINE_CATEGORIES } from "@/lib/constants";
import {
  buildWhatsAppHref,
  formatINR,
  formatISTDate,
} from "@/lib/format";
import type { MedicineDTO, MedicineListResult } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

interface MedicineInventoryViewProps {
  initialData: MedicineListResult;
  whatsapp: string;
  storeName: string;
  focusSearch?: boolean;
}

export function MedicineInventoryView({
  initialData,
  whatsapp,
  storeName,
  focusSearch = false,
}: MedicineInventoryViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [status, setStatus] = useState(searchParams.get("status") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "name");
  const [page, setPage] = useState(initialData.page);

  const [data, setData] = useState<MedicineListResult>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allCategories =
    data.categories.length > 0 ? data.categories : [...MEDICINE_CATEGORIES];

  async function fetchInventory(next: {
    q: string;
    category: string;
    status: string;
    sort: string;
    page: number;
  }) {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.category !== "all") params.set("category", next.category);
    if (next.status !== "all") params.set("status", next.status);
    if (next.sort !== "name") params.set("sort", next.sort);
    if (next.page > 1) params.set("page", String(next.page));

    startTransition(() => {
      const qs = params.toString();
      router.replace(qs ? `?${qs}` : "?", { scroll: false });
    });

    try {
      params.set("limit", "20");
      const res = await fetch(`/api/public/medicines?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Could not load medicine list.");
      const json = (await res.json()) as MedicineListResult;
      setData(json);
    } catch {
      setError("Unable to refresh medicines right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    void fetchInventory({ q: query, category, status, sort, page: 1 });
  }

  function handleFilterChange(nextPartial: Partial<{
    category: string;
    status: string;
    sort: string;
    page: number;
  }>) {
    const next = {
      q: query,
      category: nextPartial.category ?? category,
      status: nextPartial.status ?? status,
      sort: nextPartial.sort ?? sort,
      page: nextPartial.page ?? 1,
    };
    setCategory(next.category);
    setStatus(next.status);
    setSort(next.sort);
    setPage(next.page);
    void fetchInventory(next);
  }

  function handleReset() {
    setQuery("");
    setCategory("all");
    setStatus("all");
    setSort("name");
    setPage(1);
    void fetchInventory({ q: "", category: "all", status: "all", sort: "name", page: 1 });
  }

  const hasActiveFilters =
    query.trim() !== "" || category !== "all" || status !== "all" || sort !== "name";

  return (
    <div className="space-y-6">
      <search>
        <form
          onSubmit={handleSearchSubmit}
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label htmlFor="medicine-search-input" className="visually-hidden">
                Search by medicine name, brand, generic salt, or manufacturer
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="medicine-search-input"
                  name="q"
                  type="search"
                  autoFocus={focusSearch}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search medicine name, brand, generic salt (e.g. Paracetamol), or company..."
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="search"
                  className="w-full min-h-[48px] rounded-xl border border-[var(--border-strong)] bg-white pl-10 pr-4 text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--brand)]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors disabled:opacity-70"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {loading ? "Searching..." : "Search"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-4 items-end">
            <div>
              <label
                htmlFor="filter-category"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-secondary)]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Category
              </label>
              <select
                id="filter-category"
                value={category}
                onChange={(e) => handleFilterChange({ category: e.target.value, page: 1 })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--ink-primary)]"
              >
                <option value="all">All categories</option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                Availability
              </label>
              <select
                id="filter-status"
                value={status}
                onChange={(e) => handleFilterChange({ status: e.target.value, page: 1 })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--ink-primary)]"
              >
                <option value="all">All statuses</option>
                <option value="in_stock">In Stock</option>
                <option value="limited">Limited Stock</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-sort"
                className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
              >
                Sort by
              </label>
              <select
                id="filter-sort"
                value={sort}
                onChange={(e) => handleFilterChange({ sort: e.target.value, page: 1 })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm text-[var(--ink-primary)]"
              >
                <option value="name">Name (A–Z)</option>
                <option value="updated">Recently Updated</option>
                <option value="mrp_asc">MRP: Low to High</option>
                <option value="mrp_desc">MRP: High to Low</option>
              </select>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-white hover:text-[var(--ink-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>
              ) : null}
            </div>
          </div>
        </form>
      </search>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--ink-secondary)]">
        <p role="status" aria-live="polite" className="tabular-nums">
          Showing <strong className="text-[var(--ink-primary)]">{data.items.length}</strong> of{" "}
          <strong className="text-[var(--ink-primary)]">{data.total}</strong> listed medicines
          {isPending || loading ? " — updating…" : ""}
        </p>
        <p className="text-xs text-[var(--ink-muted)]">
          Availability is indicative. Visit the counter or call before travelling.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-[#f5c2c0] bg-[#fdecec] px-4 py-3 text-sm text-[#9f2525]"
        >
          {error}
        </div>
      ) : null}

      {data.items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[var(--ink-primary)]">
            No matching medicines found
          </p>
          <p className="mx-auto max-w-md text-sm text-[var(--ink-secondary)]">
            Try searching by generic salt name (for example &ldquo;Paracetamol&rdquo; or &ldquo;Cetirizine&rdquo;), clearing filters, or message our store directly to confirm availability.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
              >
                Show all medicines
              </button>
            ) : null}
            <a
              href={buildWhatsAppHref(
                whatsapp,
                `Namaste ${storeName}, I wanted to check if ${query.trim() || "a medicine"} is available at your store.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Ask on WhatsApp
            </a>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-label="Medicine stock availability listing"
            className="med-table-wrapper"
          >
            <table className="med-table med-table-responsive">
              <caption className="visually-hidden">
                Public medicine stock availability list for {storeName}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Medicine &amp; Brand</th>
                  <th scope="col">Generic Name / Salt</th>
                  <th scope="col">Strength &amp; Pack</th>
                  <th scope="col">Manufacturer</th>
                  <th scope="col">Availability</th>
                  <th scope="col">MRP</th>
                  <th scope="col">Updated</th>
                  <th scope="col">Inquire</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((med: MedicineDTO) => (
                  <tr key={med.id}>
                    <th scope="row" className="font-normal">
                      <div className="font-semibold text-[var(--ink-primary)]">
                        {med.name}
                      </div>
                      <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                        Brand: {med.brandName} · {med.category}
                      </div>
                    </th>
                    <td data-label="Generic / Salt" className="text-[var(--ink-secondary)]">
                      {med.genericName}
                    </td>
                    <td data-label="Strength & Pack" className="whitespace-nowrap">
                      <div className="font-medium text-[var(--ink-primary)] tabular-nums">
                        {med.strength}
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        {med.packSize}
                      </div>
                    </td>
                    <td data-label="Manufacturer" className="text-[var(--ink-secondary)]">
                      {med.manufacturer}
                    </td>
                    <td data-label="Availability">
                      <StatusBadge status={med.stockStatus} />
                    </td>
                    <td data-label="MRP" className="tabular-nums font-medium text-[var(--ink-primary)] whitespace-nowrap">
                      {med.showMrp && med.mrp !== null ? formatINR(med.mrp) : (
                        <span className="text-xs font-normal text-[var(--ink-muted)]">
                          Ask at counter
                        </span>
                      )}
                    </td>
                    <td data-label="Last Updated" className="text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                      {formatISTDate(med.lastUpdatedAt)}
                    </td>
                    <td data-label="Ask Availability">
                      <a
                        href={buildWhatsAppHref(
                          whatsapp,
                          `Namaste ${storeName}, is ${med.name} (${med.strength}) currently available in store?`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--brand)] hover:bg-[var(--brand-soft)] transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Check
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data.totalPages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-4 pt-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => handleFilterChange({ page: page - 1 })}
            className="rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-[var(--ink-secondary)] tabular-nums">
            Page {data.page} of {data.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= data.totalPages || loading}
            onClick={() => handleFilterChange({ page: page + 1 })}
            className="rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
          >
            Next
          </button>
        </nav>
      ) : null}
    </div>
  );
}
