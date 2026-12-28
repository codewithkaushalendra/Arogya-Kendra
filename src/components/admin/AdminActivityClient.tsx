"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { formatISTDateTime } from "@/lib/format";
import type { ActivityLogDTO } from "@/lib/types";

const ENTITY_TYPES = [
  { value: "all", label: "All activity" },
  { value: "medicine", label: "Medicines & Stock" },
  { value: "reminder", label: "Weekly Reviews" },
  { value: "pharmacy", label: "Pharmacy Profile" },
  { value: "logo", label: "Logo Uploads" },
  { value: "license", label: "Drug License" },
  { value: "pharmacist", label: "Pharmacist" },
  { value: "auth", label: "Sign Ins" },
];

export function AdminActivityClient({
  initialItems,
}: {
  initialItems: ActivityLogDTO[];
}) {
  const [items, setItems] = useState(initialItems);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  async function handleFilterChange(nextFilter: string) {
    setFilter(nextFilter);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/activity?entityType=${encodeURIComponent(nextFilter)}&limit=100`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const json = (await res.json()) as { items: ActivityLogDTO[] };
        setItems(json.items);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
            Activity History
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Basic audit trail of stock updates, weekly checks, profile changes, and admin sign-ins.
          </p>
        </div>

        <select
          aria-label="Filter activity type"
          value={filter}
          onChange={(e) => handleFilterChange(e.target.value)}
          className="min-h-[42px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm"
        >
          {ENTITY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </header>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
            Refreshing activity log…
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
            No matching activity entries.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand)]">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-[var(--ink-primary)]">
                        {item.entityLabel}
                      </span>
                      <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                        {item.entityType}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
                      {item.summary}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                      By {item.actorEmail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 pl-11 sm:pl-0 text-xs text-[var(--ink-muted)] tabular-nums">
                  {formatISTDateTime(item.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
