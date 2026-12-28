import { Download, QrCode } from "lucide-react";

interface QrCodeCardProps {
  storeName: string;
  targetUrl?: string;
  compact?: boolean;
}

export function QrCodeCard({
  storeName,
  targetUrl,
  compact = false,
}: QrCodeCardProps) {
  const qs = targetUrl ? `?url=${encodeURIComponent(targetUrl)}` : "";
  const qrSrc = `/api/qr${qs}`;
  const downloadHref = `/api/qr${qs ? `${qs}&` : "?"}format=png&size=768&download=1`;

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6">
      <div className={`flex ${compact ? "flex-col items-center text-center" : "flex-col sm:flex-row items-center"} gap-5`}>
        <div className="shrink-0 rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 shadow-2xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrSrc}
            alt={`QR code to open ${storeName} website`}
            width={compact ? 148 : 136}
            height={compact ? 148 : 136}
            className="block rounded-md"
          />
        </div>

        <div className="space-y-2.5 min-w-0">
          <div className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--brand)] ${compact ? "justify-center" : ""}`}>
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            Quick QR Access
          </div>
          <h3 className="text-base font-bold text-[var(--ink-primary)]">
            Scan to save our store on your phone
          </h3>
          <p className="text-sm text-[var(--ink-secondary)]">
            Customers can scan this QR code at the counter to check timings, phone number, map directions, and indicative medicine stock anytime.
          </p>
          <div className={`pt-1 flex flex-wrap gap-2 ${compact ? "justify-center" : ""}`}>
            <a
              href={downloadHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download QR (PNG)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
