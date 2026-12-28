import { ExternalLink, MapPin } from "lucide-react";
import { isSafeMapEmbedUrl } from "@/lib/validation";

interface MapEmbedProps {
  embedUrl: string;
  shareUrl: string;
  storeName: string;
  fullAddress: string;
}

export function MapEmbed({
  embedUrl,
  shareUrl,
  storeName,
  fullAddress,
}: MapEmbedProps) {
  const validEmbed = embedUrl && isSafeMapEmbedUrl(embedUrl);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="h-4 w-4 shrink-0 text-[var(--brand)]" aria-hidden="true" />
          <span className="truncate text-sm font-semibold text-[var(--ink-primary)]">
            {storeName} — Location Map
          </span>
        </div>
        {shareUrl ? (
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline whitespace-nowrap"
          >
            Open in Google Maps
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {validEmbed ? (
        <div className="relative h-[300px] sm:h-[340px] w-full bg-[var(--bg-muted)]">
          <iframe
            src={embedUrl}
            title={`Google Map location for ${storeName}`}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center bg-[var(--bg-subtle)]">
          <MapPin className="h-8 w-8 text-[var(--brand)]" aria-hidden="true" />
          <p className="font-semibold text-[var(--ink-primary)]">{storeName}</p>
          <p className="max-w-md text-sm text-[var(--ink-secondary)]">{fullAddress}</p>
          {shareUrl ? (
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]"
            >
              Get Directions
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      )}
    </div>
  );
}
