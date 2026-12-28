"use client";

import { useState } from "react";
import { Trash2, Upload } from "lucide-react";
import { PharmacyLogo } from "@/components/public/PharmacyLogo";
import { UP_DISTRICTS_SAMPLE } from "@/lib/constants";
import type { PharmacyProfileDTO } from "@/lib/types";

export function AdminPharmacyClient({
  initialPharmacy,
}: {
  initialPharmacy: PharmacyProfileDTO;
}) {
  const [pharmacy, setPharmacy] = useState(initialPharmacy);
  const [servicesText, setServicesText] = useState(
    initialPharmacy.services.join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const services = servicesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch("/api/admin/pharmacy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pharmacy.name,
          tagline: pharmacy.tagline,
          aboutSummary: pharmacy.aboutSummary,
          aboutStory: pharmacy.aboutStory,
          services,
          addressLine1: pharmacy.addressLine1,
          addressLine2: pharmacy.addressLine2,
          city: pharmacy.city,
          district: pharmacy.district,
          state: pharmacy.state,
          pinCode: pharmacy.pinCode,
          phone: pharmacy.phone,
          whatsapp: pharmacy.whatsapp,
          email: pharmacy.email,
          openingHours: pharmacy.openingHours,
          weeklyClosedDay: pharmacy.weeklyClosedDay,
          mapEmbedUrl: pharmacy.mapEmbedUrl,
          mapShareUrl: pharmacy.mapShareUrl,
          publicSiteUrl: pharmacy.publicSiteUrl,
          weeklyReminderEnabled: pharmacy.weeklyReminderEnabled,
          weeklyReminderDay: pharmacy.weeklyReminderDay,
          weeklyReminderNote: pharmacy.weeklyReminderNote,
          lowStockThresholdDefault: pharmacy.lowStockThresholdDefault,
        }),
      });
      const json = (await res.json()) as {
        pharmacy?: PharmacyProfileDTO;
        error?: string;
      };
      if (!res.ok || !json.pharmacy) {
        setMessage({
          type: "err",
          text: json.error || "Unable to save pharmacy profile.",
        });
      } else {
        setPharmacy(json.pharmacy);
        setServicesText(json.pharmacy.services.join("\n"));
        setMessage({
          type: "ok",
          text: "Pharmacy information saved and published.",
        });
      }
    } catch {
      setMessage({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoBusy(true);
    setMessage(null);
    const fd = new FormData();
    fd.append("logo", file);

    try {
      const res = await fetch("/api/admin/logo", { method: "POST", body: fd });
      const json = (await res.json()) as {
        pharmacy?: PharmacyProfileDTO;
        error?: string;
      };
      if (!res.ok || !json.pharmacy) {
        setMessage({ type: "err", text: json.error || "Logo upload failed." });
      } else {
        setPharmacy(json.pharmacy);
        setMessage({ type: "ok", text: "Pharmacy logo uploaded successfully." });
      }
    } catch {
      setMessage({ type: "err", text: "Unable to upload logo right now." });
    } finally {
      setLogoBusy(false);
      e.target.value = "";
    }
  }

  async function handleLogoRemove() {
    setLogoBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/logo", { method: "DELETE" });
      const json = (await res.json()) as { pharmacy?: PharmacyProfileDTO };
      if (res.ok && json.pharmacy) {
        setPharmacy(json.pharmacy);
        setMessage({ type: "ok", text: "Custom logo removed; default emblem restored." });
      }
    } finally {
      setLogoBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          Pharmacy Info, Contact &amp; Logo
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Keep store name, address, phone, WhatsApp, opening hours, map embed, and logo accurate.
        </p>
      </header>

      {message ? (
        <div
          role={message.type === "err" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            message.type === "ok"
              ? "border-[#b7e1ce] bg-[#e6f4ee] text-[#0d6847]"
              : "border-[#f5c2c0] bg-[#fdecec] text-[#9f2525]"
          }`}
        >
          {message.text}
        </div>
      ) : null}

      {/* Logo Upload Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <PharmacyLogo
          logoUrl={pharmacy.logoUrl}
          name={pharmacy.name}
          size="lg"
        />
        <div className="flex-1 space-y-2">
          <h2 className="text-base font-bold text-[var(--ink-primary)]">
            Pharmacy Logo
          </h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Upload a clean square PNG, JPEG, or WebP logo (max 2 MB). SVG uploads are disabled for security.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--brand)] px-4 text-xs font-semibold text-white hover:bg-[var(--brand-hover)]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{logoBusy ? "Uploading…" : "Upload Logo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={logoBusy}
                onChange={handleLogoUpload}
                className="visually-hidden"
              />
            </label>
            {pharmacy.logoUrl ? (
              <button
                type="button"
                disabled={logoBusy}
                onClick={handleLogoRemove}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 text-xs font-semibold text-[#9f2525] hover:bg-[#fdecec]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </section>

      {/* Main Details Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="p-name" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Pharmacy Name *
            </label>
            <input
              id="p-name"
              required
              value={pharmacy.name}
              onChange={(e) => setPharmacy({ ...pharmacy, name: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-tagline" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Short Tagline
            </label>
            <input
              id="p-tagline"
              value={pharmacy.tagline}
              onChange={(e) => setPharmacy({ ...pharmacy, tagline: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="p-summary" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Homepage Summary *
            </label>
            <textarea
              id="p-summary"
              required
              rows={2}
              value={pharmacy.aboutSummary}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, aboutSummary: e.target.value })
              }
              className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="p-story" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              About Page Description *
            </label>
            <textarea
              id="p-story"
              required
              rows={4}
              value={pharmacy.aboutStory}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, aboutStory: e.target.value })
              }
              className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="p-services" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              In-Store Services (one per line) *
            </label>
            <textarea
              id="p-services"
              required
              rows={4}
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <hr className="border-[var(--border-subtle)]" />

        <h2 className="text-base font-bold text-[var(--ink-primary)]">
          Address &amp; Contact Details
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="p-addr1" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Address Line 1 *
            </label>
            <input
              id="p-addr1"
              required
              value={pharmacy.addressLine1}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, addressLine1: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-addr2" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Address Line 2 / Landmark
            </label>
            <input
              id="p-addr2"
              value={pharmacy.addressLine2}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, addressLine2: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-city" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              City / Town *
            </label>
            <input
              id="p-city"
              required
              value={pharmacy.city}
              onChange={(e) => setPharmacy({ ...pharmacy, city: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-district" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              District *
            </label>
            <input
              id="p-district"
              list="up-districts-list"
              required
              value={pharmacy.district}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, district: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
            <datalist id="up-districts-list">
              {UP_DISTRICTS_SAMPLE.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1">
            <label htmlFor="p-state" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              State *
            </label>
            <input
              id="p-state"
              required
              value={pharmacy.state}
              onChange={(e) => setPharmacy({ ...pharmacy, state: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-pin" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              PIN Code (6 digits) *
            </label>
            <input
              id="p-pin"
              required
              pattern="\d{6}"
              inputMode="numeric"
              value={pharmacy.pinCode}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, pinCode: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-phone" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Phone Number *
            </label>
            <input
              id="p-phone"
              type="tel"
              required
              value={pharmacy.phone}
              onChange={(e) => setPharmacy({ ...pharmacy, phone: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-wa" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              WhatsApp Number *
            </label>
            <input
              id="p-wa"
              type="tel"
              required
              value={pharmacy.whatsapp}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, whatsapp: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-email" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Contact Email *
            </label>
            <input
              id="p-email"
              type="email"
              required
              value={pharmacy.email}
              onChange={(e) => setPharmacy({ ...pharmacy, email: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-hours" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Opening Hours *
            </label>
            <input
              id="p-hours"
              required
              value={pharmacy.openingHours}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, openingHours: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-closed" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Weekly Closed Day
            </label>
            <input
              id="p-closed"
              value={pharmacy.weeklyClosedDay}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, weeklyClosedDay: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="p-url" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Public Website URL (used in QR code)
            </label>
            <input
              id="p-url"
              type="url"
              value={pharmacy.publicSiteUrl}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, publicSiteUrl: e.target.value })
              }
              placeholder="https://yourstore.in"
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="p-map-embed" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Google Maps Embed URL (HTTPS iframe src only)
            </label>
            <input
              id="p-map-embed"
              type="url"
              value={pharmacy.mapEmbedUrl}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, mapEmbedUrl: e.target.value })
              }
              placeholder="https://www.google.com/maps/embed?..."
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-mono text-xs"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="p-map-share" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Google Maps Directions Link
            </label>
            <input
              id="p-map-share"
              type="url"
              value={pharmacy.mapShareUrl}
              onChange={(e) =>
                setPharmacy({ ...pharmacy, mapShareUrl: e.target.value })
              }
              placeholder="https://www.google.com/maps/search/?api=1&query=..."
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[46px] rounded-xl bg-[var(--brand)] px-6 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save Pharmacy Details"}
          </button>
        </div>
      </form>
    </div>
  );
}
