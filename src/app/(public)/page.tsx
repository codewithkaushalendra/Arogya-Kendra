import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  FileBadge2,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Search,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { MapEmbed } from "@/components/public/MapEmbed";
import { PharmacyLogo } from "@/components/public/PharmacyLogo";
import { QrCodeCard } from "@/components/public/QrCodeCard";
import { StatusBadge } from "@/components/public/StatusBadge";
import {
  buildPhoneHref,
  buildWhatsAppHref,
  formatINR,
  formatISTDate,
  formatPlainDate,
} from "@/lib/format";
import { getPublicOverview } from "@/lib/store";

async function HomeContent() {
  await connection();
  const data = await getPublicOverview();
  const { pharmacy, license, pharmacist, summary, categories, featuredMedicines } =
    data;

  if (!pharmacy) return null;

  const fullAddress = `${pharmacy.addressLine1}${
    pharmacy.addressLine2 ? `, ${pharmacy.addressLine2}` : ""
  }, ${pharmacy.city}, ${pharmacy.district}, ${pharmacy.state} – ${pharmacy.pinCode}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: pharmacy.name,
    description: pharmacy.aboutSummary,
    telephone: pharmacy.phone,
    email: pharmacy.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: [pharmacy.addressLine1, pharmacy.addressLine2]
        .filter(Boolean)
        .join(", "),
      addressLocality: pharmacy.city,
      addressRegion: pharmacy.state,
      postalCode: pharmacy.pinCode,
      addressCountry: "IN",
    },
    openingHours: pharmacy.openingHours,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* HERO SECTION */}
      <section className="border-b border-[var(--border-subtle)] bg-gradient-to-b from-[var(--brand-soft)]/70 via-white to-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <PharmacyLogo
                  logoUrl={pharmacy.logoUrl}
                  name={pharmacy.name}
                  size="lg"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                    {pharmacy.city}, {pharmacy.state}
                  </p>
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--ink-primary)] leading-[1.15]">
                    {pharmacy.name}
                  </h1>
                  {pharmacy.tagline ? (
                    <p className="mt-1 text-sm sm:text-base text-[var(--ink-secondary)]">
                      {pharmacy.tagline}
                    </p>
                  ) : null}
                </div>
              </div>

              <p className="max-w-2xl text-[15px] sm:text-base leading-relaxed text-[var(--ink-secondary)]">
                {pharmacy.aboutSummary}
              </p>

              {/* Quick address & timings strip */}
              <div className="flex flex-col gap-2 text-sm text-[var(--ink-secondary)]">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                  <span>{fullAddress}</span>
                </p>
                <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    {pharmacy.openingHours}
                  </span>
                  <span className="inline-flex items-center gap-2 tabular-nums text-[var(--ink-muted)]">
                    <CalendarClock className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                    Updated: {formatISTDate(pharmacy.websiteLastUpdatedAt)}
                  </span>
                </p>
              </div>

              {/* Call & WhatsApp Primary Actions (NO online ordering / NO cart) */}
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={buildPhoneHref(pharmacy.phone)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call {pharmacy.phone}
                </a>
                <a
                  href={buildWhatsAppHref(
                    pharmacy.whatsapp,
                    `Namaste ${pharmacy.name}, I would like to ask about medicine availability at your store.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-white px-5 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand-soft)] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp Inquiry
                </a>
                <Link
                  href="/stock"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
                >
                  Browse Stock
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <p className="text-xs text-[var(--ink-muted)]">
                In-store counter service only. No online medicine ordering, payment collection, or prescription uploads on this website.
              </p>
            </div>

            {/* Right: Focused Search Medicines Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm space-y-5">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                    <Pill className="h-3.5 w-3.5" aria-hidden="true" />
                    Search Medicines
                  </div>
                  <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                    Check counter availability before visiting
                  </h2>
                  <p className="text-sm text-[var(--ink-secondary)]">
                    Search by brand name, generic salt, or company.
                  </p>
                </div>

                <search>
                  <form action="/search" method="GET" className="space-y-3">
                    <div>
                      <label htmlFor="hero-medicine-search" className="visually-hidden">
                        Medicine name, brand, or generic salt
                      </label>
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]"
                          aria-hidden="true"
                        />
                        <input
                          id="hero-medicine-search"
                          name="q"
                          type="search"
                          placeholder="e.g. Paracetamol, Dolo 650, ORS..."
                          autoCorrect="off"
                          autoCapitalize="none"
                          spellCheck={false}
                          enterKeyHint="search"
                          className="w-full min-h-[48px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 pl-10 pr-4 text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:bg-white"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand-deep)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors"
                    >
                      <Search className="h-4 w-4" aria-hidden="true" />
                      Search Medicine Stock
                    </button>
                  </form>
                </search>

                <div className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-[var(--bg-subtle)] px-2 py-2.5">
                    <p className="text-lg font-bold text-[var(--ink-primary)] tabular-nums">
                      {summary.inStock}
                    </p>
                    <p className="text-[11px] font-medium text-[var(--status-in-ink)]">
                      In Stock
                    </p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-subtle)] px-2 py-2.5">
                    <p className="text-lg font-bold text-[var(--ink-primary)] tabular-nums">
                      {summary.limited}
                    </p>
                    <p className="text-[11px] font-medium text-[var(--status-low-ink)]">
                      Limited
                    </p>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-subtle)] px-2 py-2.5">
                    <p className="text-lg font-bold text-[var(--ink-primary)] tabular-nums">
                      {summary.totalActive}
                    </p>
                    <p className="text-[11px] font-medium text-[var(--ink-secondary)]">
                      Listed
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-center text-[var(--ink-muted)] tabular-nums">
                  Stock list last updated: {formatISTDate(pharmacy.lastStockUpdatedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AVAILABLE MEDICINE OVERVIEW */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[var(--ink-primary)]">
                Available Medicine Overview
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                Recently updated items across common categories. Contact the counter to confirm exact batch and quantity.
              </p>
            </div>
            <Link
              href="/stock"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline whitespace-nowrap"
            >
              View complete stock list
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {categories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.name}
                  href={`/stock?category=${encodeURIComponent(cat.name)}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] transition-colors"
                >
                  <span>{cat.name}</span>
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)] tabular-nums">
                    {cat.count}
                  </span>
                </Link>
              ))}
            </div>
          ) : null}

          {featuredMedicines.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featuredMedicines.map((med) => (
                <article
                  key={med.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-strong)] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--brand)]">
                        {med.category}
                      </span>
                      <StatusBadge status={med.stockStatus} />
                    </div>
                    <h3 className="text-base font-bold text-[var(--ink-primary)] leading-snug">
                      {med.name}
                    </h3>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      Salt: {med.genericName}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {med.strength} · {med.packSize} · {med.manufacturer}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
                    <span className="font-semibold text-[var(--ink-primary)] tabular-nums">
                      MRP: {med.showMrp && med.mrp !== null ? formatINR(med.mrp) : "At counter"}
                    </span>
                    <span className="text-[var(--ink-muted)] tabular-nums">
                      {formatISTDate(med.lastUpdatedAt)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-8 text-center text-sm text-[var(--ink-secondary)]">
              No medicines are listed yet. Store admins can add inventory from the Admin Dashboard.
            </div>
          )}
        </div>
      </section>

      {/* PHARMACIST & DRUG LICENSE SUMMARY */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-subtle)] py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[var(--ink-primary)]">
              Pharmacist &amp; Drug License Information
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Published directly by the store for customer transparency. Verify original documents inside the pharmacy or with the issuing authority.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Pharmacist Card */}
            <article className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                  <UserRoundCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                    Registered Pharmacist
                  </p>
                  <h3 className="text-lg font-bold text-[var(--ink-primary)]">
                    {pharmacist ? pharmacist.fullName : "Not published yet"}
                  </h3>
                </div>
              </div>

              {pharmacist ? (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-[var(--border-subtle)]">
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Qualification</dt>
                    <dd className="font-semibold text-[var(--ink-primary)]">
                      {pharmacist.qualification}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Registration No.</dt>
                    <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] break-all">
                      {pharmacist.registrationNumber}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Duty Hours</dt>
                    <dd className="text-[var(--ink-secondary)]">{pharmacist.dutyHours}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Valid Until</dt>
                    <dd className="text-[var(--ink-secondary)] tabular-nums">
                      {formatPlainDate(pharmacist.registrationValidUntil)}
                    </dd>
                  </div>
                </dl>
              ) : null}

              <Link
                href="/pharmacist"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
              >
                View pharmacist details
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>

            {/* Drug License Card */}
            <article className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                  <FileBadge2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand)]">
                    Retail Drug License
                  </p>
                  <h3 className="text-lg font-bold text-[var(--ink-primary)]">
                    {license ? license.firmName : "Not published yet"}
                  </h3>
                </div>
              </div>

              {license ? (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-[var(--border-subtle)]">
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Form 20 Number</dt>
                    <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] break-all">
                      {license.form20Number}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Form 21 Number</dt>
                    <dd className="font-mono text-xs font-semibold text-[var(--ink-primary)] break-all">
                      {license.form21Number}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">License Holder</dt>
                    <dd className="text-[var(--ink-secondary)]">{license.licenseHolderName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--ink-muted)]">Valid Until</dt>
                    <dd className="text-[var(--ink-secondary)] tabular-nums">
                      {formatPlainDate(license.validUntil)}
                    </dd>
                  </div>
                </dl>
              ) : null}

              <Link
                href="/drug-license"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
              >
                View full license record
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          </div>

          <p className="flex items-start gap-2 text-xs text-[var(--ink-muted)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
            <span>
              Displayed details are self-published by the store for transparency and do not constitute government endorsement or automatic legal compliance verification.
            </span>
          </p>
        </div>
      </section>

      {/* MAP LOCATION + QR CODE + LAST UPDATED */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[var(--ink-primary)]">
              Visit Our Store &amp; Quick QR Access
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Find us on Google Maps or scan the QR code to bookmark this pharmacy on your mobile phone.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <MapEmbed
                embedUrl={pharmacy.mapEmbedUrl}
                shareUrl={pharmacy.mapShareUrl}
                storeName={pharmacy.name}
                fullAddress={fullAddress}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
              <QrCodeCard
                storeName={pharmacy.name}
                targetUrl={pharmacy.publicSiteUrl || undefined}
                compact
              />

              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-2 text-sm">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Website Freshness Status
                </p>
                <div className="flex justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span>Website last updated</span>
                  <strong className="text-[var(--ink-primary)] tabular-nums">
                    {formatISTDate(pharmacy.websiteLastUpdatedAt)}
                  </strong>
                </div>
                <div className="flex justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span>Stock availability updated</span>
                  <strong className="text-[var(--ink-primary)] tabular-nums">
                    {formatISTDate(pharmacy.lastStockUpdatedAt)}
                  </strong>
                </div>
                <div className="flex justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span>Weekly closed day</span>
                  <strong className="text-[var(--ink-primary)]">
                    {pharmacy.weeklyClosedDay}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[var(--ink-muted)]">
          Loading pharmacy home…
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
