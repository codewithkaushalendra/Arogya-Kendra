import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { stockStatusLabel } from "@/lib/format";
import type { StockStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: StockStatus }) {
  if (status === "in_stock") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-in-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-in-ink)] whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        {stockStatusLabel(status)}
      </span>
    );
  }
  if (status === "limited") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-low-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-low-ink)] whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        {stockStatusLabel(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-out-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-out-ink)] whitespace-nowrap">
      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
      {stockStatusLabel(status)}
    </span>
  );
}
