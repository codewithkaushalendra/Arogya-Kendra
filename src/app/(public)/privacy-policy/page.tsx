import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { formatISTDate } from "@/lib/format";
import { getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How this independent pharmacy information portal handles visitor privacy.",
};

async function PrivacyContent() {
  await connection();
  const pharmacy = await getPharmacyProfile();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 space-y-6">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          Policy
        </p>
        <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-[var(--ink-muted)] tabular-nums">
          Last updated: {formatISTDate(pharmacy?.websiteLastUpdatedAt)}
        </p>
      </header>

      <div className="space-y-5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            1. Informational Purpose Only
          </h2>
          <p>
            This website for <strong>{pharmacy?.name ?? "our pharmacy"}</strong> is designed strictly as a public information directory showing store address, contact numbers, operating hours, published license and pharmacist details, and indicative medicine availability.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            2. No Medical, Prescription, or Payment Collection
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>We do <strong>not</strong> offer online medicine ordering or checkout.</li>
            <li>We do <strong>not</strong> collect debit/credit card, UPI, or bank payment information.</li>
            <li>We do <strong>not</strong> accept or store prescription uploads on this website.</li>
            <li>Visitors can browse all public pages without creating an account.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            3. Cookies &amp; Administrator Sessions
          </h2>
          <p>
            Public visitors are not tracked with advertising cookies. An HTTP-only, secure session cookie is used solely for authorized pharmacy administrators who sign in to update store information and inventory listings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            4. External Links (Google Maps &amp; WhatsApp)
          </h2>
          <p>
            When you click a WhatsApp inquiry button or open Google Maps directions, you leave this website and interact directly with those third-party services under their own privacy policies. Please avoid sending sensitive personal health records over unsecured chat links.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            5. Contact Regarding Privacy
          </h2>
          <p>
            For questions about this policy, please contact the store at{" "}
            {pharmacy?.email ? (
              <a href={`mailto:${pharmacy.email}`} className="text-[var(--brand)] font-medium hover:underline">
                {pharmacy.email}
              </a>
            ) : (
              "the pharmacy counter"
            )}
            .
          </p>
        </section>
      </div>
    </article>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-16 text-sm text-[var(--ink-muted)]">Loading privacy policy…</div>}>
      <PrivacyContent />
    </Suspense>
  );
}
