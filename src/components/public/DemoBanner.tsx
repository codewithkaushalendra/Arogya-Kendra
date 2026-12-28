import { Info } from "lucide-react";

export function DemoBanner({ isDemo }: { isDemo: boolean }) {
  if (!isDemo) return null;
  return (
    <div
      role="region"
      aria-label="Demonstration environment notice"
      className="no-print border-b border-[var(--demo-border)] bg-[var(--demo-bg)] text-[var(--demo-ink)]"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-xs sm:text-[13px] font-medium">
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          <strong>DEMO ENVIRONMENT:</strong> Sample Uttar Pradesh pharmacy data is displayed for demonstration only. Replace all details with verified store records in production.
        </span>
      </div>
    </div>
  );
}
