"use client";

import { useState } from "react";
import { FileBadge2, UserRoundCheck } from "lucide-react";
import type { DrugLicenseDTO, PharmacistDTO } from "@/lib/types";

interface AdminComplianceClientProps {
  initialLicense: DrugLicenseDTO;
  initialPharmacist: PharmacistDTO;
}

export function AdminComplianceClient({
  initialLicense,
  initialPharmacist,
}: AdminComplianceClientProps) {
  const [license, setLicense] = useState(initialLicense);
  const [pharmacist, setPharmacist] = useState(initialPharmacist);
  const [savingSection, setSavingSection] = useState<"license" | "pharmacist" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function saveLicense(e: React.FormEvent) {
    e.preventDefault();
    setSavingSection("license");
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/compliance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "license",
          data: {
            form20Number: license.form20Number,
            form21Number: license.form21Number,
            licenseHolderName: license.licenseHolderName,
            firmName: license.firmName,
            issuingAuthority: license.issuingAuthority,
            districtOffice: license.districtOffice,
            issueDate: license.issueDate,
            validUntil: license.validUntil,
            premisesAddress: license.premisesAddress,
            statusNote: license.statusNote,
            verificationGuidance: license.verificationGuidance,
          },
        }),
      });
      const json = (await res.json()) as { license?: DrugLicenseDTO; error?: string };
      if (!res.ok || !json.license) {
        setFeedback({ type: "err", text: json.error || "Failed to save drug license." });
      } else {
        setLicense(json.license);
        setFeedback({ type: "ok", text: "Drug license details updated on public website." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while saving license." });
    } finally {
      setSavingSection(null);
    }
  }

  async function savePharmacist(e: React.FormEvent) {
    e.preventDefault();
    setSavingSection("pharmacist");
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/compliance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "pharmacist",
          data: {
            fullName: pharmacist.fullName,
            qualification: pharmacist.qualification,
            registrationNumber: pharmacist.registrationNumber,
            councilName: pharmacist.councilName,
            registrationValidUntil: pharmacist.registrationValidUntil,
            dutyHours: pharmacist.dutyHours,
            experienceYears: Number(pharmacist.experienceYears),
            languagesSpoken: pharmacist.languagesSpoken,
            bio: pharmacist.bio,
          },
        }),
      });
      const json = (await res.json()) as { pharmacist?: PharmacistDTO; error?: string };
      if (!res.ok || !json.pharmacist) {
        setFeedback({ type: "err", text: json.error || "Failed to save pharmacist record." });
      } else {
        setPharmacist(json.pharmacist);
        setFeedback({ type: "ok", text: "Registered pharmacist details updated on public website." });
      }
    } catch {
      setFeedback({ type: "err", text: "Network error while saving pharmacist record." });
    } finally {
      setSavingSection(null);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
          License &amp; Pharmacist Details
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          Enter exact figures from your original printed documents. Avoid sample placeholders in production.
        </p>
      </header>

      {feedback ? (
        <div
          role={feedback.type === "err" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "ok"
              ? "border-[#b7e1ce] bg-[#e6f4ee] text-[#0d6847]"
              : "border-[#f5c2c0] bg-[#fdecec] text-[#9f2525]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Drug License Form */}
      <form
        onSubmit={saveLicense}
        className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand)]">
            <FileBadge2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Drug License Information (Form 20 / 21)
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Shown on Homepage and /drug-license
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="dl-20" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Form 20 License Number *
            </label>
            <input
              id="dl-20"
              required
              value={license.form20Number}
              onChange={(e) => setLicense({ ...license, form20Number: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-21" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Form 21 License Number *
            </label>
            <input
              id="dl-21"
              required
              value={license.form21Number}
              onChange={(e) => setLicense({ ...license, form21Number: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-holder" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              License Holder Name *
            </label>
            <input
              id="dl-holder"
              required
              value={license.licenseHolderName}
              onChange={(e) => setLicense({ ...license, licenseHolderName: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-firm" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Registered Firm Name *
            </label>
            <input
              id="dl-firm"
              required
              value={license.firmName}
              onChange={(e) => setLicense({ ...license, firmName: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-auth" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Issuing Authority *
            </label>
            <input
              id="dl-auth"
              required
              value={license.issuingAuthority}
              onChange={(e) => setLicense({ ...license, issuingAuthority: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-office" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              District / Division Office *
            </label>
            <input
              id="dl-office"
              required
              value={license.districtOffice}
              onChange={(e) => setLicense({ ...license, districtOffice: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-issue" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Issue Date *
            </label>
            <input
              id="dl-issue"
              type="date"
              required
              value={license.issueDate}
              onChange={(e) => setLicense({ ...license, issueDate: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="dl-valid" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Valid Until *
            </label>
            <input
              id="dl-valid"
              type="date"
              required
              value={license.validUntil}
              onChange={(e) => setLicense({ ...license, validUntil: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="dl-addr" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Licensed Premises Address *
            </label>
            <input
              id="dl-addr"
              required
              value={license.premisesAddress}
              onChange={(e) => setLicense({ ...license, premisesAddress: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="dl-guidance" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Customer Verification Guidance
            </label>
            <textarea
              id="dl-guidance"
              rows={2}
              value={license.verificationGuidance}
              onChange={(e) =>
                setLicense({ ...license, verificationGuidance: e.target.value })
              }
              className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSection === "license"}
            className="min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
          >
            {savingSection === "license" ? "Saving…" : "Save License Details"}
          </button>
        </div>
      </form>

      {/* Registered Pharmacist Form */}
      <form
        onSubmit={savePharmacist}
        className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-soft)] text-[var(--brand)]">
            <UserRoundCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[var(--ink-primary)]">
              Registered Pharmacist Details
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              Shown on Homepage and /pharmacist
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="ph-name" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Full Name *
            </label>
            <input
              id="ph-name"
              required
              value={pharmacist.fullName}
              onChange={(e) => setPharmacist({ ...pharmacist, fullName: e.target.value })}
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-qual" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Qualification (e.g. B.Pharm, D.Pharm) *
            </label>
            <input
              id="ph-qual"
              required
              value={pharmacist.qualification}
              onChange={(e) =>
                setPharmacist({ ...pharmacist, qualification: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-reg" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Registration Number *
            </label>
            <input
              id="ph-reg"
              required
              value={pharmacist.registrationNumber}
              onChange={(e) =>
                setPharmacist({ ...pharmacist, registrationNumber: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm font-mono"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-council" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Pharmacy Council *
            </label>
            <input
              id="ph-council"
              required
              value={pharmacist.councilName}
              onChange={(e) =>
                setPharmacist({ ...pharmacist, councilName: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-valid" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Registration Valid Until *
            </label>
            <input
              id="ph-valid"
              type="date"
              required
              value={pharmacist.registrationValidUntil}
              onChange={(e) =>
                setPharmacist({
                  ...pharmacist,
                  registrationValidUntil: e.target.value,
                })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-hours" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Duty Hours *
            </label>
            <input
              id="ph-hours"
              required
              value={pharmacist.dutyHours}
              onChange={(e) =>
                setPharmacist({ ...pharmacist, dutyHours: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-exp" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Experience (Years)
            </label>
            <input
              id="ph-exp"
              type="number"
              min={0}
              max={70}
              value={pharmacist.experienceYears}
              onChange={(e) =>
                setPharmacist({
                  ...pharmacist,
                  experienceYears: Number(e.target.value),
                })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="ph-lang" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Languages Spoken
            </label>
            <input
              id="ph-lang"
              value={pharmacist.languagesSpoken}
              onChange={(e) =>
                setPharmacist({ ...pharmacist, languagesSpoken: e.target.value })
              }
              className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <label htmlFor="ph-bio" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Short Note / Bio
            </label>
            <textarea
              id="ph-bio"
              rows={3}
              value={pharmacist.bio}
              onChange={(e) => setPharmacist({ ...pharmacist, bio: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSection === "pharmacist"}
            className="min-h-[44px] rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
          >
            {savingSection === "pharmacist"
              ? "Saving…"
              : "Save Pharmacist Details"}
          </button>
        </div>
      </form>
    </div>
  );
}
