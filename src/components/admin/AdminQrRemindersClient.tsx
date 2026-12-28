"use client";

import { useState } from "react";
import {
  BellRing,
  CheckCircle2,
  Download,
  Printer,
  QrCode,
} from "lucide-react";
import { WEEKDAYS } from "@/lib/constants";
import { formatISTDateTime, formatPlainDate } from "@/lib/format";
import type { PharmacyProfileDTO, WeeklyReminderStatus } from "@/lib/types";

interface AdminQrRemindersClientProps {
  initialPharmacy: PharmacyProfileDTO;
  initialReminder: WeeklyReminderStatus;
}

export function AdminQrRemindersClient({
  initialPharmacy,
  initialReminder,
}: AdminQrRemindersClientProps) {
  const [pharmacy, setPharmacy] = useState(initialPharmacy);
  const [reminder, setReminder] = useState(initialReminder);
  const [qrUrlInput, setQrUrlInput] = useState(
    initialPharmacy.publicSiteUrl || "http://localhost:3000"
  );
  const [checkNote, setCheckNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const safeQrParam = qrUrlInput.trim()
    ? `?url=${encodeURIComponent(qrUrlInput.trim())}`
    : "";
  const qrPreviewSrc = `/api/qr${safeQrParam}${safeQrParam ? "&" : "?"}size=512`;
  const downloadPng = `/api/qr${safeQrParam}${safeQrParam ? "&" : "?"}format=png&size=1024&download=1`;
  const downloadSvg = `/api/qr${safeQrParam}${safeQrParam ? "&" : "?"}format=svg&size=1024&download=1`;

  async function handleSaveReminder(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/pharmacy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: pharmacy.name,
          tagline: pharmacy.tagline,
          aboutSummary: pharmacy.aboutSummary,
          aboutStory: pharmacy.aboutStory,
          services: pharmacy.services,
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
          publicSiteUrl: qrUrlInput.trim(),
          weeklyReminderEnabled: pharmacy.weeklyReminderEnabled,
          weeklyReminderDay: pharmacy.weeklyReminderDay,
          weeklyReminderNote: pharmacy.weeklyReminderNote,
          lowStockThresholdDefault: pharmacy.lowStockThresholdDefault,
        }),
      });
      const json = (await res.json()) as { pharmacy?: PharmacyProfileDTO; error?: string };
      if (!res.ok || !json.pharmacy) {
        setFeedback(json.error || "Unable to save settings.");
      } else {
        setPharmacy(json.pharmacy);
        setFeedback("QR target URL and weekly reminder settings saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmCheck() {
    setConfirming(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/reminders/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: checkNote }),
      });
      const json = (await res.json()) as {
        pharmacy?: PharmacyProfileDTO;
        reminder?: WeeklyReminderStatus;
      };
      if (res.ok && json.pharmacy && json.reminder) {
        setPharmacy(json.pharmacy);
        setReminder(json.reminder);
        setCheckNote("");
        setFeedback("Weekly stock review confirmed! Timestamp updated on public site.");
      }
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="no-print">
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          QR Code &amp; Weekly Reminders
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Download or print a counter QR poster for customers and manage your weekly stock update workflow.
        </p>
      </header>

      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className="no-print rounded-xl border border-[#b7e1ce] bg-[#e6f4ee] px-4 py-3 text-sm font-medium text-[#0d6847]"
        >
          {feedback}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Printable QR Counter Poster */}
        <section className="lg:col-span-6 space-y-4">
          <div className="print-poster rounded-2xl border-2 border-[var(--brand)] bg-white p-6 sm:p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-soft)] px-3 py-1 text-xs font-semibold text-[var(--brand-deep)]">
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              Scan to Visit Online
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--ink-primary)]">
              {pharmacy.name}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              {pharmacy.addressLine1}, {pharmacy.city}, {pharmacy.state} {pharmacy.pinCode}
            </p>
            <div className="mx-auto inline-block rounded-2xl border border-[var(--border-subtle)] bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrPreviewSrc}
                alt={`QR code for ${pharmacy.name}`}
                width={220}
                height={220}
                className="block rounded-lg"
              />
            </div>
            <p className="text-xs font-semibold text-[var(--ink-primary)]">
              Check medicine stock, timings, map directions &amp; phone number
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] font-mono break-all">
              {qrUrlInput || pharmacy.publicSiteUrl}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              Phone: {pharmacy.phone} · {pharmacy.openingHours}
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2.5">
            <a
              href={downloadPng}
              className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download PNG
            </a>
            <a
              href={downloadSvg}
              className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download SVG
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-white px-4 text-sm font-semibold text-[var(--brand)] hover:bg-[var(--brand-soft)]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Poster
            </button>
          </div>
        </section>

        {/* Weekly Stock Update Workflow & Settings */}
        <section className="no-print lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[var(--ink-primary)]">
                Confirm Weekly Stock Update
              </h2>
            </div>

            <div className="rounded-xl bg-[var(--bg-subtle)] p-4 text-xs space-y-1.5 text-[var(--ink-secondary)]">
              <p className="tabular-nums">
                Last stock update:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {formatISTDateTime(pharmacy.lastStockUpdatedAt)}
                </strong>
              </p>
              <p className="tabular-nums">
                Days since last check:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {reminder.daysSinceUpdate}
                </strong>
              </p>
              <p className="tabular-nums">
                Next suggested review:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {formatPlainDate(reminder.nextDueDate)}
                </strong>
              </p>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="check-note" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Optional review note (saved in activity history)
              </label>
              <input
                id="check-note"
                type="text"
                value={checkNote}
                onChange={(e) => setCheckNote(e.target.value)}
                placeholder="e.g. Checked pain relief, ORS, and diabetes shelves."
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmCheck}
              disabled={confirming}
              className="w-full min-h-[46px] rounded-xl bg-[var(--brand-deep)] text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
            >
              {confirming ? "Updating timestamp…" : "Mark Weekly Stock Check Complete"}
            </button>
          </div>

          <form
            onSubmit={handleSaveReminder}
            className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <BellRing className="h-5 w-5 text-[var(--brand)]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[var(--ink-primary)]">
                QR Target &amp; Reminder Preferences
              </h2>
            </div>

            <div className="space-y-1">
              <label htmlFor="qr-url-input" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Website URL encoded in QR code
              </label>
              <input
                id="qr-url-input"
                type="url"
                value={qrUrlInput}
                onChange={(e) => setQrUrlInput(e.target.value)}
                placeholder="https://yourstore.in"
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-mono text-xs"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                id="rem-enabled"
                type="checkbox"
                checked={pharmacy.weeklyReminderEnabled}
                onChange={(e) =>
                  setPharmacy({
                    ...pharmacy,
                    weeklyReminderEnabled: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[var(--brand)]"
              />
              <label htmlFor="rem-enabled" className="text-sm text-[var(--ink-primary)]">
                Show weekly stock update reminder on dashboard
              </label>
            </div>

            <div className="space-y-1">
              <label htmlFor="rem-day" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Preferred Review Day
              </label>
              <select
                id="rem-day"
                value={pharmacy.weeklyReminderDay}
                onChange={(e) =>
                  setPharmacy({ ...pharmacy, weeklyReminderDay: e.target.value })
                }
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm"
              >
                {WEEKDAYS.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="rem-note" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Reminder Checklist Note
              </label>
              <textarea
                id="rem-note"
                rows={2}
                value={pharmacy.weeklyReminderNote}
                onChange={(e) =>
                  setPharmacy({ ...pharmacy, weeklyReminderNote: e.target.value })
                }
                className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full min-h-[44px] rounded-xl bg-[var(--brand)] text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save Preferences"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
