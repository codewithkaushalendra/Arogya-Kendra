import { Suspense } from "react";
import { connection } from "next/server";
import { AdminActivityClient } from "@/components/admin/AdminActivityClient";
import { listActivity } from "@/lib/store";

async function ActivityLoader() {
  await connection();
  const items = await listActivity(100);
  return <AdminActivityClient initialItems={items} />;
}

export default function AdminActivityPage() {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--ink-muted)]">Loading activity history…</div>}>
      <ActivityLoader />
    </Suspense>
  );
}
