import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { MapEmbed } from "@/components/public/MapEmbed";
import { QrCodeCard } from "@/components/public/QrCodeCard";
import { buildPhoneHref, buildWhatsAppHref } from "@/lib/format";
import { getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Address, phone number, WhatsApp inquiry, email, opening hours, and Google Maps directions.",
};

async function ContactContent() {
  await connection();
  const pharmacy = await getPharmacyProfile();
  if (!pharmacy) return null;

  const fullAddress = `${pharmacy.addressLine1}${
    pharmacy.addressLine2 ? `, ${pharmacy.addressLine2}` : ""
  }, ${pharmacy.city}, ${pharmacy.district}, ${pharmacy.state} – ${pharmacy.pinCode}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 space-y-10">
      <header className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          Visit or Call
        </p>
        <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Contact {pharmacy.name}
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
          Call or send a quick WhatsApp message to ask about medicine availability or store timings. All purchases take place in person at the counter.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 space-y-5">
            <h2 className="text-lg font-bold text-[var(--ink-primary)]">
              Direct Contact Information
            </h2>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--ink-primary)]">Address</p>
                  <p className="text-[var(--ink-secondary)] leading-relaxed">{fullAddress}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--ink-primary)]">Phone</p>
                  <a
                    href={buildPhoneHref(pharmacy.phone)}
                    className="font-semibold text-[var(--brand)] hover:underline tabular-nums"
                  >
                    {pharmacy.phone}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--ink-primary)]">WhatsApp</p>
                  <a
                    href={buildWhatsAppHref(
                      pharmacy.whatsapp,
                      `Namaste ${pharmacy.name}, I have a question about medicine availability.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[var(--brand)] hover:underline tabular-nums"
                  >
                    {pharmacy.whatsapp} (Open WhatsApp)
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--ink-primary)]">Email</p>
                  <a
                    href={`mailto:${pharmacy.email}`}
                    className="break-all text-[var(--ink-secondary)] hover:text-[var(--brand)]"
                  >
                    {pharmacy.email}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand)]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[var(--ink-primary)]">Opening Hours</p>
                  <p className="text-[var(--ink-secondary)]">{pharmacy.openingHours}</p>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Weekly closed day: {pharmacy.weeklyClosedDay}
                  </p>
                </div>
              </li>
            </ul>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a
                href={buildPhoneHref(pharmacy.phone)}
                className="flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call Now
              </a>
              <a
                href={buildWhatsAppHref(
                  pharmacy.whatsapp,
                  `Namaste ${pharmacy.name}, I want to ask about medicine availability.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-white px-4 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand-soft)]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 text-xs text-[var(--ink-secondary)] leading-relaxed">
            <strong className="text-[var(--ink-primary)]">Please do not share prescriptions over this website:</strong>{" "}
            We do not accept online orders, payment details, or prescription uploads here. For medical emergencies, please contact your nearest hospital or emergency helpline immediately.
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <MapEmbed
            embedUrl={pharmacy.mapEmbedUrl}
            shareUrl={pharmacy.mapShareUrl}
            storeName={pharmacy.name}
            fullAddress={fullAddress}
          />
          <QrCodeCard
            storeName={pharmacy.name}
            targetUrl={pharmacy.publicSiteUrl || undefined}
          />
        </div>
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-sm text-[var(--ink-muted)]">Loading contact details…</div>}>
      <ContactContent />
    </Suspense>
  );
}
