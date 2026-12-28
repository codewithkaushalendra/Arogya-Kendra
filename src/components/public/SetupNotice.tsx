import { Database } from "lucide-react";

export function SetupNotice() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--bg-subtle)] px-4 py-16">
      <div className="max-w-lg w-full rounded-2xl border border-[var(--border-subtle)] bg-white p-8 space-y-4">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
          <Database className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--ink-primary)]">
          Pharmacy database not configured yet
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
          To prevent fake medical data from ever appearing in production, this portal stays blank until you connect MongoDB or explicitly enable demo mode.
        </p>
        <div className="rounded-xl bg-[var(--bg-subtle)] p-4 font-mono text-xs text-[var(--ink-primary)] space-y-1.5 border border-[var(--border-subtle)]">
          <p># Production:</p>
          <p>MONGODB_URI=mongodb+srv://...</p>
          <p>SESSION_SECRET=long-random-secret-key</p>
          <p className="pt-2"># Or local preview with clearly labelled demo data:</p>
          <p>DEMO_MODE=true</p>
        </div>
      </div>
    </main>
  );
}
