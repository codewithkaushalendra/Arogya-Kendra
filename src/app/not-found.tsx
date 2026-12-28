import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center justify-center px-6 py-20 bg-[var(--bg-subtle)]">
      <div className="max-w-md w-full bg-white border border-[var(--border-subtle)] rounded-2xl p-8 text-center">
        <p className="text-sm font-semibold text-[var(--brand)] tracking-wide uppercase">
          Page not found
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--ink-primary)]">
          We couldn&apos;t locate that page
        </h1>
        <p className="mt-3 text-sm text-[var(--ink-secondary)]">
          The link may have moved or been mistyped. Return to the pharmacy homepage or search current medicine stock.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Search Medicines
          </Link>
        </div>
      </div>
    </main>
  );
}
