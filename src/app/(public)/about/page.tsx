import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { CheckCircle2, Clock, MapPin, Phone, ShieldCheck } from "lucide-react";
import { PharmacyLogo } from "@/components/public/PharmacyLogo";
import { buildPhoneHref, formatISTDate } from "@/lib/format";
import { getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: "About Pharmacy",
  description: "Learn about our independent retail medical store, services, hours, and counter-first transparency.",
};

async function AboutContent() {
  await connection();
  const pharmacy = await getPharmacyProfile();
  if (!pharmacy) return null;

  const paragraphs = pharmacy.aboutStory
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 space-y-10">
      <header className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          About Pharmacy
        </p>
        <div className="flex items-center gap-4">
          <PharmacyLogo logoUrl={pharmacy.logoUrl} name={pharmacy.name} size="lg" />
          <div>
            <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
              {pharmacy.name}
            </h1>
            <p className="text-sm text-[var(--ink-secondary)]">
              {pharmacy.tagline || `${pharmacy.city}, ${pharmacy.state}`}
            </p>
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-[var(--ink-primary)]">Our Store</h2>
        <div className="space-y-4 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          {paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-bold text-[var(--ink-primary)]">
          What We Offer In-Store
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {pharmacy.services.map((service) => (
            <li
              key={service}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-white p-3.5 text-sm text-[var(--ink-primary)]"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]"
                aria-hidden="true"
              />
              <span>{service}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-[var(--ink-primary)]">
            Store Address &amp; Hours
          </h2>
          <p className="flex items-start gap-2 text-sm text-[var(--ink-secondary)]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <span>
              {pharmacy.addressLine1}
              {pharmacy.addressLine2 ? `, ${pharmacy.addressLine2}` : ""},{" "}
              {pharmacy.city}, {pharmacy.district}, {pharmacy.state} – {pharmacy.pinCode}
            </span>
          </p>
          <p className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
            <Clock className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            {pharmacy.openingHours} ({pharmacy.weeklyClosedDay})
          </p>
          <p className="flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
            <Phone className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <a href={buildPhoneHref(pharmacy.phone)} className="text-[var(--brand)] font-semibold hover:underline tabular-nums">
              {pharmacy.phone}
            </a>
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-[var(--ink-primary)]">
            Transparency Records
          </h2>
          <p className="flex items-start gap-2 text-sm text-[var(--ink-secondary)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <span>
              No online ordering, payment gateway, or prescription upload is offered on this portal. All dispensing occurs in person at the pharmacy counter.
            </span>
          </p>
          <div className="flex flex-wrap gap-3 pt-1 text-sm font-semibold">
            <Link href="/drug-license" className="text-[var(--brand)] hover:underline">
              Drug License Details →
            </Link>
            <Link href="/pharmacist" className="text-[var(--brand)] hover:underline">
              Registered Pharmacist →
            </Link>
          </div>
          <p className="text-xs text-[var(--ink-muted)] tabular-nums pt-1">
            Last updated: {formatISTDate(pharmacy.websiteLastUpdatedAt)}
          </p>
        </div>
      </section>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-16 text-sm text-[var(--ink-muted)]">Loading store details…</div>}>
      <AboutContent />
    </Suspense>
  );
}
