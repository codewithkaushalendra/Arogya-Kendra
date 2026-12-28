import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Clock, Languages, ShieldAlert, UserRoundCheck } from "lucide-react";
import { formatISTDate, formatPlainDate } from "@/lib/format";
import { getPharmacist, getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: "Registered Pharmacist Details",
  description: "View the registered pharmacist name, qualification, council registration number, and duty hours.",
};

async function PharmacistContent() {
  await connection();
  const [pharmacist, pharmacy] = await Promise.all([
    getPharmacist(),
    getPharmacyProfile(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 space-y-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          <UserRoundCheck className="h-4 w-4" aria-hidden="true" />
          Store Disclosure
        </div>
        <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Registered Pharmacist Details
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
          Published pharmacist details and counter duty schedule for {pharmacy?.name ?? "this pharmacy"}.
        </p>
      </header>

      {pharmacist ? (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-white overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 border-b border-[var(--border-subtle)] bg-[var(--brand-soft)]/50 px-6 py-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--brand)] text-white text-xl font-bold">
              {pharmacist.fullName
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase())
                .join("")}
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[var(--ink-primary)]">
                {pharmacist.fullName}
              </h2>
              <p className="text-sm font-medium text-[var(--brand-deep)]">
                {pharmacist.qualification}
                {pharmacist.experienceYears > 0
                  ? ` · ${pharmacist.experienceYears} years experience`
                  : ""}
              </p>
              <p className="text-xs text-[var(--ink-muted)] tabular-nums">
                Record updated: {formatISTDate(pharmacist.updatedAt)}
              </p>
            </div>
          </div>

          <dl className="divide-y divide-[var(--border-subtle)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Registration Number</dt>
              <dd className="sm:col-span-2 font-mono text-sm font-semibold text-[var(--ink-primary)] break-all">
                {pharmacist.registrationNumber}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Pharmacy Council</dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-secondary)]">
                {pharmacist.councilName}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Registration Valid Until</dt>
              <dd className="sm:col-span-2 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                {formatPlainDate(pharmacist.registrationValidUntil)}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)] flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                Counter Duty Hours
              </dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-primary)]">
                {pharmacist.dutyHours}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)] flex items-center gap-1.5">
                <Languages className="h-3.5 w-3.5 text-[var(--brand)]" aria-hidden="true" />
                Languages Spoken
              </dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-secondary)]">
                {pharmacist.languagesSpoken}
              </dd>
            </div>
            {pharmacist.bio ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
                <dt className="text-sm font-medium text-[var(--ink-muted)]">About</dt>
                <dd className="sm:col-span-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {pharmacist.bio}
                </dd>
              </div>
            ) : null}
          </dl>
        </section>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-8 text-sm text-[var(--ink-secondary)]">
          Pharmacist details have not been published yet. Please check at the store counter.
        </div>
      )}

      <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 flex items-start gap-3 text-xs text-[var(--ink-secondary)] leading-relaxed">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
        <p>
          <strong className="text-[var(--ink-primary)]">Verification Note:</strong> Pharmacist information displayed above is maintained by the store owner. Verify registration status directly with the Uttar Pradesh State Pharmacy Council or view the original certificate inside the pharmacy.
        </p>
      </aside>

      <div className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/drug-license" className="text-[var(--brand)] hover:underline">
          View Drug License Details →
        </Link>
        <Link href="/stock" className="text-[var(--ink-secondary)] hover:text-[var(--brand)]">
          Check Medicine Stock →
        </Link>
      </div>
    </div>
  );
}

export default function PharmacistPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-16 text-sm text-[var(--ink-muted)]">Loading pharmacist details…</div>}>
      <PharmacistContent />
    </Suspense>
  );
}
