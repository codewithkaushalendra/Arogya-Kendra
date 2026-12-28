import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { getDataMode } from "@/lib/env";
import { getAuthenticatedAdmin, getPharmacyProfile } from "@/lib/store";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Admin Dashboard",
  },
  robots: { index: false, follow: false },
};

async function ProtectedAdminChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    redirect("/admin/login");
  }

  const pharmacy = await getPharmacyProfile();
  const isDemo = getDataMode() === "demo" || Boolean(pharmacy?.isDemoData);

  return (
    <AdminShell
      user={auth.user}
      storeName={pharmacy?.name || "Pharmacy Admin"}
      logoUrl={pharmacy?.logoUrl || null}
      isDemo={isDemo}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-subtle)] text-sm text-[var(--ink-muted)]">
          Loading admin dashboard…
        </div>
      }
    >
      <ProtectedAdminChrome>{children}</ProtectedAdminChrome>
    </Suspense>
  );
}
