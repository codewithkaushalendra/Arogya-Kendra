import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { buildPhoneHref, formatISTDate } from "@/lib/format";
import type { DrugLicenseDTO, PharmacyProfileDTO } from "@/lib/types";
import { PharmacyLogo } from "./PharmacyLogo";

interface SiteFooterProps {
  pharmacy: PharmacyProfileDTO;
  license: DrugLicenseDTO | null;
}

export function SiteFooter({ pharmacy, license }: SiteFooterProps) {
  return (
    <footer className="no-print mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <PharmacyLogo
                logoUrl={pharmacy.logoUrl}
                name={pharmacy.name}
                size="sm"
              />
              <div>
                <p className="font-bold text-[var(--ink-primary)] leading-tight">
                  {pharmacy.name}
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  {pharmacy.district}, {pharmacy.state}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed">
              {pharmacy.aboutSummary}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Information &amp; availability directory only — no online ordering, payment, or prescription upload.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] uppercase tracking-wide">
              Quick Links
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/stock" className="hover:text-[var(--brand)] transition-colors">
                  Medicine Stock
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-[var(--brand)] transition-colors">
                  Medicine Search
                </Link>
              </li>
              <li>
                <Link href="/pharmacist" className="hover:text-[var(--brand)] transition-colors">
                  Registered Pharmacist
                </Link>
              </li>
              <li>
                <Link href="/drug-license" className="hover:text-[var(--brand)] transition-colors">
                  Drug License Details
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--brand)] transition-colors">
                  About Pharmacy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--brand)] transition-colors">
                  Contact &amp; Map
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] uppercase tracking-wide">
              Store Details
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>
                  {pharmacy.addressLine1}
                  {pharmacy.addressLine2 ? `, ${pharmacy.addressLine2}` : ""},{" "}
                  {pharmacy.city}, {pharmacy.state} {pharmacy.pinCode}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <a
                  href={buildPhoneHref(pharmacy.phone)}
                  className="hover:text-[var(--brand)] tabular-nums"
                >
                  {pharmacy.phone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <a
                  href={`mailto:${pharmacy.email}`}
                  className="break-all hover:text-[var(--brand)]"
                >
                  {pharmacy.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <span>{pharmacy.openingHours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[var(--ink-primary)] uppercase tracking-wide">
              Transparency &amp; Updates
            </h2>
            <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
                Published License Reference
              </div>
              {license ? (
                <p className="font-mono text-[11px] text-[var(--ink-secondary)] break-all">
                  Form 20: {license.form20Number}
                </p>
              ) : (
                <p className="text-[var(--ink-muted)]">Not published yet.</p>
              )}
              <p className="pt-1 border-t border-[var(--border-subtle)] text-[var(--ink-muted)] tabular-nums">
                Website updated: <strong className="text-[var(--ink-primary)]">{formatISTDate(pharmacy.websiteLastUpdatedAt)}</strong>
              </p>
              <p className="text-[var(--ink-muted)] tabular-nums">
                Stock updated: <strong className="text-[var(--ink-primary)]">{formatISTDate(pharmacy.lastStockUpdatedAt)}</strong>
              </p>
            </div>
            <p className="mt-3 text-xs">
              <Link href="/admin/login" className="font-medium text-[var(--brand)] hover:underline">
                Store Admin Login →
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {pharmacy.name}. Always verify medicines, pricing, and license documents directly at the store counter.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-[var(--brand)]">
              Privacy Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-[var(--brand)]">
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
