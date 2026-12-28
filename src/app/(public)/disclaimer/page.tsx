import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { formatISTDate } from "@/lib/format";
import { getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Medical, stock availability, pricing, and regulatory disclosure disclaimer.",
};

async function DisclaimerContent() {
  await connection();
  const pharmacy = await getPharmacyProfile();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 space-y-6">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          Important Information
        </p>
        <h1 className="text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Disclaimer
        </h1>
        <p className="text-sm text-[var(--ink-muted)] tabular-nums">
          Last updated: {formatISTDate(pharmacy?.websiteLastUpdatedAt)}
        </p>
      </header>

      <div className="space-y-5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            1. Not Medical Advice
          </h2>
          <p>
            Information displayed on this website—including medicine names, generic salts, categories, strengths, and notes—is provided strictly for store stock reference. It is <strong>not</strong> medical advice, diagnosis, or a recommendation to start, stop, or substitute any medicine. Always consult a qualified physician or registered medical practitioner before using any medication.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            2. Indicative Stock Availability &amp; MRP
          </h2>
          <p>
            Although the store updates this list periodically (with a recommended weekly review workflow), actual counter availability can change quickly. Displayed MRP values are indicative reference figures; always confirm the printed MRP, batch number, and expiry date on the physical medicine pack at the store counter before purchase.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            3. No Government Approval or Automatic Legal Compliance Claim
          </h2>
          <p>
            Drug license numbers, registered pharmacist details, and store disclosures published on this website are entered by the pharmacy owner for customer transparency. This website does <strong>not</strong> represent endorsement or certification by any government department, nor does using this website guarantee automatic compliance with applicable laws or drug rules. Customers may verify records directly with the Food Safety and Drug Administration (FSDA), Uttar Pradesh, the Uttar Pradesh State Pharmacy Council, or by inspecting original printed certificates displayed inside the pharmacy.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            4. No Online Sale of Medicines
          </h2>
          <p>
            This portal does not sell medicines online, process payments, accept prescription uploads, or ship orders. All dispensing happens exclusively in person at the pharmacy counter.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-[var(--ink-primary)]">
            5. Medical Emergencies
          </h2>
          <p>
            In case of a medical emergency, adverse drug reaction, or urgent health condition, please seek immediate attention at the nearest hospital or contact local emergency services.
          </p>
        </section>
      </div>
    </article>
  );
}

export default function DisclaimerPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-3xl px-4 py-16 text-sm text-[var(--ink-muted)]">Loading disclaimer…</div>}>
      <DisclaimerContent />
    </Suspense>
  );
}
