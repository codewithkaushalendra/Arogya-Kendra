"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  FileBadge2,
  PackageCheck,
  Pill,
  QrCode,
  Store,
  XCircle,
} from "lucide-react";
import { formatISTDateTime } from "@/lib/format";
import type {
  ActivityLogDTO,
  InventorySummary,
  PharmacyProfileDTO,
  WeeklyReminderStatus,
} from "@/lib/types";

interface AdminOverviewClientProps {
  initialSummary: InventorySummary;
  initialPharmacy: PharmacyProfileDTO;
  initialReminder: WeeklyReminderStatus;
  recentActivities: ActivityLogDTO[];
}

export function AdminOverviewClient({
  initialSummary,
  initialPharmacy,
  initialReminder,
  recentActivities,
}: AdminOverviewClientProps) {
  const [reminder, setReminder] = useState(initialReminder);
  const [pharmacy, setPharmacy] = useState(initialPharmacy);
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  async function handleConfirmWeeklyCheck() {
    setConfirming(true);
    setToast(null);
    try {
      const res = await fetch("/api/admin/reminders/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: "Reviewed stock quantities from Admin Dashboard overview.",
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const json = (await res.json()) as {
        pharmacy: PharmacyProfileDTO;
        reminder: WeeklyReminderStatus;
      };
      setPharmacy(json.pharmacy);
      setReminder(json.reminder);
      setToast("Weekly stock check confirmed. Public last-updated timestamp refreshed.");
    } catch {
      setToast("Unable to confirm right now. Please try again.");
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Manage stock availability, store disclosures, QR code, and weekly updates for {pharmacy.name}.
          </p>
        </div>
        <p className="text-xs text-[var(--ink-muted)] tabular-nums">
          Last stock update:{" "}
          <strong className="text-[var(--ink-primary)]">
            {formatISTDateTime(pharmacy.lastStockUpdatedAt)}
          </strong>
        </p>
      </header>

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#b7e1ce] bg-[#e6f4ee] px-4 py-3 text-sm font-medium text-[#0d6847]"
        >
          {toast}
        </div>
      ) : null}

      {/* Weekly Stock Update Reminder Banner */}
      {reminder.enabled ? (
        <section
          className={`rounded-2xl border p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between ${
            reminder.isOverdue
              ? "border-[#f3c6c4] bg-[#fdecec]"
              : reminder.isDueSoon
                ? "border-[var(--demo-border)] bg-[var(--demo-bg)]"
                : "border-[#c7e6d9] bg-[var(--brand-soft)]"
          }`}
        >
          <div className="flex items-start gap-3">
            {reminder.isOverdue || reminder.isDueSoon ? (
              <AlertTriangle
                className={`mt-0.5 h-5 w-5 shrink-0 ${
                  reminder.isOverdue ? "text-[#9f2525]" : "text-[#8a5100]"
                }`}
                aria-hidden="true"
              />
            ) : (
              <CalendarCheck2
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]"
                aria-hidden="true"
              />
            )}
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-[var(--ink-primary)]">
                {reminder.isOverdue
                  ? `Weekly stock update overdue (${reminder.daysSinceUpdate} days since last update)`
                  : reminder.isDueSoon
                    ? `Weekly stock update due soon (${reminder.daysSinceUpdate} days since last update)`
                    : `Stock list is up to date (${reminder.daysSinceUpdate} day${reminder.daysSinceUpdate === 1 ? "" : "s"} ago)`}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                Reminder day: <strong>{reminder.reminderDay}</strong>. {reminder.reminderNote}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/admin/medicines"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-strong)] bg-white px-3.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Review Stock
            </Link>
            <button
              type="button"
              onClick={handleConfirmWeeklyCheck}
              disabled={confirming}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[var(--brand)] px-4 text-xs font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
            >
              {confirming ? "Confirming…" : "Confirm Weekly Check"}
            </button>
          </div>
        </section>
      ) : null}

      {/* Inventory KPI Cards */}
      <section aria-label="Inventory summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--ink-muted)]">
            <span className="text-xs font-medium">Active Listed</span>
            <PackageCheck className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tabular-nums">
            {initialSummary.totalActive}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--status-in-ink)]">
            <span className="text-xs font-medium">In Stock</span>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--status-in-ink)] tabular-nums">
            {initialSummary.inStock}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--status-low-ink)]">
            <span className="text-xs font-medium">Limited Stock</span>
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--status-low-ink)] tabular-nums">
            {initialSummary.limited}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--status-out-ink)]">
            <span className="text-xs font-medium">Out of Stock</span>
            <XCircle className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--status-out-ink)] tabular-nums">
            {initialSummary.outOfStock}
          </p>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-[var(--ink-muted)]">
            <span className="text-xs font-medium">Archived</span>
            <Archive className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--ink-secondary)] tabular-nums">
            {initialSummary.archived}
          </p>
        </div>
      </section>

      {/* Quick Actions + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--ink-primary)]">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-2.5">
            {[
              {
                href: "/admin/medicines",
                icon: Pill,
                title: "Manage Medicines & Stock",
                desc: "Add, edit, update quantities, or archive items",
              },
              {
                href: "/admin/pharmacy",
                icon: Store,
                title: "Pharmacy Profile & Logo",
                desc: "Upload logo, edit phone, WhatsApp, address & hours",
              },
              {
                href: "/admin/compliance",
                icon: FileBadge2,
                title: "License & Pharmacist",
                desc: "Update Form 20/21 numbers & pharmacist profile",
              },
              {
                href: "/admin/qr-reminders",
                icon: QrCode,
                title: "Download QR Code",
                desc: "Print counter poster & configure weekly reminder",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3.5 hover:border-[var(--brand)] hover:bg-[var(--brand-soft)]/40 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] truncate">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
              <Activity className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
              Recent Activity
            </h2>
            <Link
              href="/admin/activity"
              className="text-xs font-semibold text-[var(--brand)] hover:underline"
            >
              View full history →
            </Link>
          </div>

          {recentActivities.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)] py-6 text-center">
              No activity recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentActivities.map((act) => (
                <li key={act.id} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-0.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--ink-primary)]">
                      {act.entityLabel}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {act.summary}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {formatISTDateTime(act.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
