import { Suspense } from "react";
import { connection } from "next/server";
import { AdminQrRemindersClient } from "@/components/admin/AdminQrRemindersClient";
import { calculateWeeklyReminderStatus } from "@/lib/format";
import { getPharmacyProfile } from "@/lib/store";

async function QrRemindersLoader() {
  await connection();
  const pharmacy = await getPharmacyProfile();
  if (!pharmacy) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-8 text-sm text-[var(--ink-secondary)]">
        Pharmacy profile not found.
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
    <AdminQrRemindersClient
      initialPharmacy={pharmacy}
      initialReminder={reminder}
    />
  );
}

export default function AdminQrRemindersPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--ink-muted)]">Loading QR &amp; reminders…</div>}>
      <QrRemindersLoader />
    </Suspense>
  );
}
