import { Suspense } from "react";
import { connection } from "next/server";
import { AdminOverviewClient } from "@/components/admin/AdminOverviewClient";
import { calculateWeeklyReminderStatus } from "@/lib/format";
import {
  getInventorySummary,
  getPharmacyProfile,
  listActivity,
} from "@/lib/store";

async function OverviewLoader() {
  await connection();
  const [pharmacy, stats, recentActivities] = await Promise.all([
    getPharmacyProfile(),
    getInventorySummary(),
    listActivity(8),
  ]);

  if (!pharmacy) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-8 text-sm text-[var(--ink-secondary)]">
        Pharmacy profile is not initialized yet. Run the database seed script or enable DEMO_MODE.
      </div>
    );
  }

  const reminder = calculateWeeklyReminderStatus({
    enabled: pharmacy.weeklyReminderEnabled,
    reminderDay: pharmacy.weeklyReminderDay,
    reminderNote: pharmacy.weeklyReminderNote,
    lastStockUpdatedAt: pharmacy.lastStockUpdatedAt,
  });

  return (
    <AdminOverviewClient
      initialSummary={stats.summary}
      initialPharmacy={pharmacy}
      initialReminder={reminder}
      recentActivities={recentActivities}
    />
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--ink-muted)]">Loading overview…</div>}>
      <OverviewLoader />
    </Suspense>
  );
}
