import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { FileBadge2, Info, ShieldAlert } from "lucide-react";
import { formatISTDate, formatPlainDate } from "@/lib/format";
import { getDrugLicense, getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: "Drug License Details",
  description: "Published retail drug license information (Form 20 / Form 21) for customer transparency.",
};

async function DrugLicenseContent() {
  await connection();
  const [license, pharmacy] = await Promise.all([
    getDrugLicense(),
    getPharmacyProfile(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 space-y-8">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          <FileBadge2 className="h-4 w-4" aria-hidden="true" />
          Store Disclosure
        </div>
        <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Drug License Details
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
          Retail drug license reference published by {pharmacy?.name ?? "this pharmacy"} for easy customer inspection.
        </p>
      </header>

      {license ? (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-white overflow-hidden">
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-[var(--ink-primary)]">{license.firmName}</h2>
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">
              Record updated: {formatISTDate(license.updatedAt)}
            </span>
          </div>

          <dl className="divide-y divide-[var(--border-subtle)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Form 20 License Number</dt>
              <dd className="sm:col-span-2 font-mono text-sm font-semibold text-[var(--ink-primary)] break-all">
                {license.form20Number}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Form 21 License Number</dt>
              <dd className="sm:col-span-2 font-mono text-sm font-semibold text-[var(--ink-primary)] break-all">
                {license.form21Number}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">License Holder Name</dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-primary)]">{license.licenseHolderName}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Issuing Authority</dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-secondary)]">{license.issuingAuthority}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">District / Division Office</dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-secondary)]">{license.districtOffice}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Date of Issue</dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-primary)] tabular-nums">
                {formatPlainDate(license.issueDate)}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Valid Until</dt>
              <dd className="sm:col-span-2 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                {formatPlainDate(license.validUntil)}
              </dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-6 py-4">
              <dt className="text-sm font-medium text-[var(--ink-muted)]">Licensed Premises Address</dt>
              <dd className="sm:col-span-2 text-sm text-[var(--ink-secondary)]">{license.premisesAddress}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-8 text-sm text-[var(--ink-secondary)]">
          Drug license details have not been published yet. Please ask at the pharmacy counter or contact the store directly.
        </div>
      )}

      {license?.verificationGuidance ? (
        <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--brand-soft)]/50 p-5 flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
          <div className="text-sm text-[var(--ink-secondary)] space-y-1">
            <p className="font-semibold text-[var(--ink-primary)]">How to verify</p>
            <p>{license.verificationGuidance}</p>
            {license.statusNote ? (
              <p className="text-xs text-[var(--ink-muted)] pt-1">{license.statusNote}</p>
            ) : null}
          </div>
        </aside>
      ) : null}

      <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 flex items-start gap-3 text-xs text-[var(--ink-secondary)] leading-relaxed">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
        <p>
          <strong className="text-[var(--ink-primary)]">Important Notice:</strong> This website displays self-reported store information entered by the pharmacy administrator. Displaying a license number here does not imply government approval, third-party certification, or automatic legal compliance. Always verify records directly with the Food Safety and Drug Administration (FSDA), Uttar Pradesh, or inspect the original license copy displayed inside the premises.
        </p>
      </aside>

      <div className="flex flex-wrap gap-4 text-sm font-semibold">
        <Link href="/pharmacist" className="text-[var(--brand)] hover:underline">
          View Registered Pharmacist →
        </Link>
        <Link href="/contact" className="text-[var(--ink-secondary)] hover:text-[var(--brand)]">
          Contact Store →
        </Link>
      </div>
    </div>
  );
}

export default function DrugLicensePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-16 text-sm text-[var(--ink-muted)]">Loading license details…</div>}>
      <DrugLicenseContent />
    </Suspense>
  );
}
