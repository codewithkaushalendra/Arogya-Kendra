"use client";

import { useRef, useState } from "react";
import {
  Archive,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Search,
  X,
} from "lucide-react";
import { StatusBadge } from "@/components/public/StatusBadge";
import { DOSAGE_FORMS, MEDICINE_CATEGORIES } from "@/lib/constants";
import { formatINR, formatISTDate } from "@/lib/format";
import type { MedicineDTO, MedicineListResult } from "@/lib/types";

interface AdminMedicinesClientProps {
  initialData: MedicineListResult;
  defaultThreshold: number;
}

const EMPTY_FORM = {
  name: "",
  brandName: "",
  genericName: "",
  manufacturer: "",
  category: MEDICINE_CATEGORIES[0] as string,
  strength: "",
  packSize: "",
  dosageForm: DOSAGE_FORMS[0] as string,
  stockQuantity: "0",
  lowStockThreshold: "10",
  mrp: "",
  showMrp: true,
  notes: "",
};

export function AdminMedicinesClient({
  initialData,
  defaultThreshold,
}: AdminMedicinesClientProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [data, setData] = useState<MedicineListResult>(initialData);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"active" | "archived" | "all">("active");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    lowStockThreshold: String(defaultThreshold),
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [quickQty, setQuickQty] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function refresh(next?: {
    q?: string;
    view?: "active" | "archived" | "all";
    category?: string;
  }) {
    setLoading(true);
    const params = new URLSearchParams();
    const qVal = next?.q ?? search;
    const vVal = next?.view ?? view;
    const cVal = next?.category ?? categoryFilter;
    if (qVal.trim()) params.set("q", qVal.trim());
    params.set("view", vVal);
    if (cVal !== "all") params.set("category", cVal);
    params.set("limit", "100");
    params.set("sort", "updated");

    try {
      const res = await fetch(`/api/admin/medicines?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error();
      const json = (await res.json()) as MedicineListResult;
      setData(json);
    } catch {
      setStatusMsg("Could not refresh medicines list.");
    } finally {
      setLoading(false);
    }
  }

  function openAddModal() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      lowStockThreshold: String(defaultThreshold),
    });
    setFormError(null);
    dialogRef.current?.showModal();
  }

  function openEditModal(med: MedicineDTO) {
    setEditingId(med.id);
    setForm({
      name: med.name,
      brandName: med.brandName,
      genericName: med.genericName,
      manufacturer: med.manufacturer,
      category: med.category,
      strength: med.strength,
      packSize: med.packSize,
      dosageForm: med.dosageForm,
      stockQuantity: String(med.stockQuantity),
      lowStockThreshold: String(med.lowStockThreshold),
      mrp: med.mrp === null ? "" : String(med.mrp),
      showMrp: med.showMrp,
      notes: med.notes,
    });
    setFormError(null);
    dialogRef.current?.showModal();
  }

  function closeModal() {
    dialogRef.current?.close();
  }

  async function handleSaveMedicine(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload = {
      ...form,
      stockQuantity: Number(form.stockQuantity),
      lowStockThreshold: Number(form.lowStockThreshold),
      mrp: form.mrp.trim() === "" ? null : Number(form.mrp),
    };

    try {
      const url = editingId
        ? `/api/admin/medicines/${editingId}`
        : "/api/admin/medicines";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(json.error || "Please check all required fields.");
        setSaving(false);
        return;
      }

      closeModal();
      setStatusMsg(
        editingId
          ? `Saved changes for ${form.name}.`
          : `Added ${form.name} to inventory.`
      );
      await refresh();
    } catch {
      setFormError("Network error while saving medicine.");
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStockSave(med: MedicineDTO) {
    const raw = quickQty[med.id] ?? String(med.stockQuantity);
    const qty = Number(raw);
    if (!Number.isInteger(qty) || qty < 0) {
      setStatusMsg("Enter a valid non-negative whole number for stock quantity.");
      return;
    }

    setBusyId(med.id);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/medicines/${med.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stockQuantity: qty }),
      });
      if (!res.ok) throw new Error();
      setStatusMsg(`Updated stock for ${med.name} to ${qty}.`);
      setQuickQty((prev) => {
        const next = { ...prev };
        delete next[med.id];
        return next;
      });
      await refresh();
    } catch {
      setStatusMsg(`Failed to update stock for ${med.name}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleArchive(med: MedicineDTO) {
    setBusyId(med.id);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/medicines/${med.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: !med.isArchived }),
      });
      if (!res.ok) throw new Error();
      setStatusMsg(
        med.isArchived
          ? `Restored ${med.name} to public stock list.`
          : `Archived ${med.name} (hidden from public view).`
      );
      await refresh();
    } catch {
      setStatusMsg(`Failed to update archive state for ${med.name}.`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-primary)] tracking-tight">
            Medicines &amp; Stock
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            Add medicines, adjust counter quantities, edit details, or archive discontinued items.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Medicine
        </button>
      </header>

      {statusMsg ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[#b7e1ce] bg-[#e6f4ee] px-4 py-3 text-sm font-medium text-[#0d6847]"
        >
          {statusMsg}
        </div>
      ) : null}

      {/* Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void refresh({ q: search });
        }}
        className="rounded-2xl border border-[var(--border-subtle)] bg-white p-4 flex flex-col gap-3 md:flex-row md:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="admin-med-search" className="visually-hidden">
            Search medicines
          </label>
          <input
            id="admin-med-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, brand, salt, or manufacturer..."
            className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white pl-9 pr-3 text-sm"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            void refresh({ category: e.target.value });
          }}
          className="min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm"
        >
          <option value="all">All categories</option>
          {MEDICINE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by archive view"
          value={view}
          onChange={(e) => {
            const v = e.target.value as "active" | "archived" | "all";
            setView(v);
            void refresh({ view: v });
          }}
          className="min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm"
        >
          <option value="active">Active only</option>
          <option value="archived">Archived only</option>
          <option value="all">All entries</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] rounded-lg bg-[var(--brand-deep)] px-4 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
        >
          {loading ? "Loading…" : "Filter"}
        </button>
      </form>

      {/* Inventory Table */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-white overflow-hidden">
        <div tabIndex={0} role="region" aria-label="Admin medicine inventory table" className="med-table-wrapper">
          <table className="med-table med-table-responsive">
            <caption className="visually-hidden">Manage medicines and stock quantities</caption>
            <thead>
              <tr>
                <th scope="col">Medicine</th>
                <th scope="col">Generic / Strength</th>
                <th scope="col">Status</th>
                <th scope="col">Stock Qty</th>
                <th scope="col">MRP</th>
                <th scope="col">Updated</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-sm text-[var(--ink-muted)]">
                    No medicines found in this view.
                  </td>
                </tr>
              ) : (
                data.items.map((med) => {
                  const editedVal = quickQty[med.id];
                  const isDirty = editedVal !== undefined && Number(editedVal) !== med.stockQuantity;
                  return (
                    <tr key={med.id} className={med.isArchived ? "opacity-70 bg-[#fafafa]" : ""}>
                      <th scope="row" className="font-normal">
                        <div className="font-semibold text-[var(--ink-primary)]">
                          {med.name}
                          {med.isArchived ? (
                            <span className="ml-2 rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--ink-muted)]">
                              Archived
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {med.brandName} · {med.category}
                        </div>
                      </th>
                      <td data-label="Salt & Strength">
                        <div className="text-sm text-[var(--ink-secondary)]">{med.genericName}</div>
                        <div className="text-xs text-[var(--ink-muted)]">
                          {med.strength} · {med.packSize}
                        </div>
                      </td>
                      <td data-label="Status">
                        <StatusBadge status={med.stockStatus} />
                      </td>
                      <td data-label="Stock Qty">
                        <div className="flex items-center gap-1.5 justify-end md:justify-start">
                          <label htmlFor={`qty-${med.id}`} className="visually-hidden">
                            Quantity for {med.name}
                          </label>
                          <input
                            id={`qty-${med.id}`}
                            type="number"
                            min={0}
                            max={100000}
                            value={editedVal ?? String(med.stockQuantity)}
                            onChange={(e) =>
                              setQuickQty((prev) => ({
                                ...prev,
                                [med.id]: e.target.value,
                              }))
                            }
                            className="w-20 min-h-[38px] rounded-lg border border-[var(--border-strong)] bg-white px-2 text-sm tabular-nums text-center"
                          />
                          {isDirty ? (
                            <button
                              type="button"
                              disabled={busyId === med.id}
                              onClick={() => handleQuickStockSave(med)}
                              aria-label={`Save quantity for ${med.name}`}
                              className="inline-flex h-[38px] items-center gap-1 rounded-lg bg-[var(--brand)] px-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-hover)]"
                            >
                              <Save className="h-3.5 w-3.5" aria-hidden="true" />
                              Save
                            </button>
                          ) : null}
                        </div>
                      </td>
                      <td data-label="MRP" className="tabular-nums text-sm whitespace-nowrap">
                        {med.mrp !== null ? formatINR(med.mrp) : "—"}
                        {!med.showMrp && med.mrp !== null ? (
                          <span className="block text-[10px] text-[var(--ink-muted)]">Hidden publicly</span>
                        ) : null}
                      </td>
                      <td data-label="Updated" className="text-xs text-[var(--ink-muted)] tabular-nums whitespace-nowrap">
                        {formatISTDate(med.lastUpdatedAt)}
                      </td>
                      <td data-label="Actions">
                        <div className="flex items-center gap-1.5 justify-end md:justify-start">
                          <button
                            type="button"
                            onClick={() => openEditModal(med)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyId === med.id}
                            onClick={() => handleToggleArchive(med)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 text-xs font-semibold text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                          >
                            {med.isArchived ? (
                              <>
                                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                                Restore
                              </>
                            ) : (
                              <>
                                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                Archive
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Native Accessible Modal Dialog for Add/Edit Medicine */}
      <dialog
        ref={dialogRef}
        aria-labelledby="medicine-dialog-title"
        className="m-auto w-[min(94vw,42rem)] max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-white p-0 shadow-xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-[var(--border-subtle)] bg-white px-6 py-4">
          <h1 id="medicine-dialog-title" className="text-lg font-bold text-[var(--ink-primary)]">
            {editingId ? "Edit Medicine" : "Add New Medicine"}
          </h1>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSaveMedicine} className="p-6 space-y-4">
          {formError ? (
            <div role="alert" className="rounded-lg border border-[#f5c2c0] bg-[#fdecec] px-3.5 py-2.5 text-sm text-[#9f2525]">
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="med-name" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Medicine Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
                placeholder="e.g. Dolo 650"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-brand" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Brand Name <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-brand"
                required
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
                placeholder="e.g. Dolo"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label htmlFor="med-generic" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Generic Name / Salt <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-generic"
                required
                value={form.genericName}
                onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
                placeholder="e.g. Paracetamol"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-mfg" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Manufacturer <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-mfg"
                required
                value={form.manufacturer}
                onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
                placeholder="e.g. Micro Labs Ltd"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-category" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Category <span aria-hidden="true">*</span>
              </label>
              <select
                id="med-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm"
              >
                {MEDICINE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="med-strength" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Strength <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-strength"
                required
                value={form.strength}
                onChange={(e) => setForm({ ...form, strength: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
                placeholder="e.g. 650 mg"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-pack" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Pack Size <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-pack"
                required
                value={form.packSize}
                onChange={(e) => setForm({ ...form, packSize: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm"
                placeholder="e.g. Strip of 15 tablets"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-form" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Dosage Form
              </label>
              <select
                id="med-form"
                value={form.dosageForm}
                onChange={(e) => setForm({ ...form, dosageForm: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-3 text-sm"
              >
                {DOSAGE_FORMS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="med-qty" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Stock Quantity <span aria-hidden="true">*</span>
              </label>
              <input
                id="med-qty"
                type="number"
                min={0}
                required
                value={form.stockQuantity}
                onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-threshold" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                Limited Stock Alert Threshold
              </label>
              <input
                id="med-threshold"
                type="number"
                min={1}
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: e.target.value })
                }
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="med-mrp" className="block text-xs font-semibold text-[var(--ink-secondary)]">
                MRP (₹, optional)
              </label>
              <input
                id="med-mrp"
                type="number"
                step="0.01"
                min={0}
                value={form.mrp}
                onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                className="w-full min-h-[44px] rounded-lg border border-[var(--border-strong)] px-3 text-sm tabular-nums"
                placeholder="e.g. 33.75"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              id="med-show-mrp"
              type="checkbox"
              checked={form.showMrp}
              onChange={(e) => setForm({ ...form, showMrp: e.target.checked })}
              className="h-4 w-4 accent-[var(--brand)]"
            />
            <label htmlFor="med-show-mrp" className="text-sm text-[var(--ink-secondary)]">
              Show MRP on public website
            </label>
          </div>

          <div className="space-y-1">
            <label htmlFor="med-notes" className="block text-xs font-semibold text-[var(--ink-secondary)]">
              Counter Note (optional)
            </label>
            <textarea
              id="med-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
              placeholder="e.g. Dispensed strictly against valid prescription at counter."
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="min-h-[44px] rounded-lg border border-[var(--border-strong)] bg-white px-4 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-lg bg-[var(--brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] disabled:opacity-60"
            >
              {saving ? "Saving…" : editingId ? "Save Changes" : "Add Medicine"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
