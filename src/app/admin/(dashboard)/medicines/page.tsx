import { Suspense } from "react";
import { connection } from "next/server";
import { AdminMedicinesClient } from "@/components/admin/AdminMedicinesClient";
import { getPharmacyProfile, listMedicines } from "@/lib/store";

async function MedicinesLoader() {
  await connection();
  const [data, pharmacy] = await Promise.all([
    listMedicines({ includeArchived: false, sort: "updated", limit: 100 }),
    getPharmacyProfile(),
  ]);

  return (
    <AdminMedicinesClient
      initialData={data}
      defaultThreshold={pharmacy?.lowStockThresholdDefault ?? 10}
    />
  );
}

export default function AdminMedicinesPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--ink-muted)]">Loading medicines…</div>}>
      <MedicinesLoader />
    </Suspense>
  );
}
