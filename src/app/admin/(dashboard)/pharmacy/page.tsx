import { Suspense } from "react";
import { connection } from "next/server";
import { AdminPharmacyClient } from "@/components/admin/AdminPharmacyClient";
import { getPharmacyProfile } from "@/lib/store";

async function PharmacyLoader() {
  await connection();
  const pharmacy = await getPharmacyProfile();
  if (!pharmacy) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-8 text-sm text-[var(--ink-secondary)]">
        Pharmacy profile not found.
      </div>
    );
  }
  return <AdminPharmacyClient initialPharmacy={pharmacy} />;
}

export default function AdminPharmacyPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--ink-muted)]">Loading store settings…</div>}>
      <PharmacyLoader />
    </Suspense>
  );
}
