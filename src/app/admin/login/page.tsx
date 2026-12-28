import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getDataMode } from "@/lib/env";
import { getAuthenticatedAdmin, getPharmacyProfile } from "@/lib/store";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from "@/lib/store/demo-seed";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

async function LoginContent() {
  await connection();
  const mode = getDataMode();
  const existing = await getAuthenticatedAdmin();
  if (existing) {
    redirect("/admin");
  }
  const pharmacy = await getPharmacyProfile();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg-subtle)] px-4 py-12">
      <AdminLoginForm
        isDemo={mode === "demo"}
        demoEmail={mode === "demo" ? DEMO_ADMIN_EMAIL : undefined}
        demoPassword={mode === "demo" ? DEMO_ADMIN_PASSWORD : undefined}
        storeName={pharmacy?.name || "Pharmacy Portal"}
      />
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[var(--bg-subtle)] text-sm text-[var(--ink-muted)]">Loading sign in…</div>}>
      <LoginContent />
    </Suspense>
  );
}
