import crypto from "crypto";
import fs from "fs";
import path from "path";
import { computeStockStatus } from "../format";
import { SESSION_TTL_MS } from "../constants";
import type {
  ActivityLogDTO,
  AdminUserDTO,
  DrugLicenseDTO,
  InventorySummary,
  MediaAssetDTO,
  MedicineDTO,
  MedicineListResult,
  MedicineQuery,
  PharmacistDTO,
  PharmacyProfileDTO,
} from "../types";
import { createDemoSeedState, type DemoStoreState } from "./demo-seed";

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(DATA_DIR, "demo-store.json");

declare global {
  var _demoStoreCache: DemoStoreState | undefined;
}

function readState(): DemoStoreState {
  if (global._demoStoreCache) {
    return global._demoStoreCache;
  }

  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, "utf8")) as DemoStoreState;
      if (parsed && parsed.pharmacy && Array.isArray(parsed.medicines)) {
        global._demoStoreCache = parsed;
        return parsed;
      }
    }
  } catch {
    // Re-seed if file is unreadable in demo mode.
  }

  const seeded = createDemoSeedState();
  writeState(seeded);
  return seeded;
}

function writeState(state: DemoStoreState): void {
  global._demoStoreCache = state;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Ignore read-only filesystem errors (state still persists in memory for demo session).
  }
}

function pushActivity(
  state: DemoStoreState,
  entry: Omit<ActivityLogDTO, "id" | "createdAt">
): void {
  state.activities.unshift({
    ...entry,
    id: `act-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  });
  if (state.activities.length > 200) {
    state.activities = state.activities.slice(0, 200);
  }
}

function computeSummary(medicines: MedicineDTO[]): {
  summary: InventorySummary;
  categories: { name: string; count: number }[];
} {
  let inStock = 0;
  let limited = 0;
  let outOfStock = 0;
  let archived = 0;
  const catMap = new Map<string, number>();

  for (const med of medicines) {
    if (med.isArchived) {
      archived += 1;
      continue;
    }
    if (med.stockStatus === "in_stock") inStock += 1;
    else if (med.stockStatus === "limited") limited += 1;
    else outOfStock += 1;

    catMap.set(med.category, (catMap.get(med.category) ?? 0) + 1);
  }

  const categories = Array.from(catMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return {
    summary: {
      totalActive: inStock + limited + outOfStock,
      inStock,
      limited,
      outOfStock,
      archived,
      categoriesCount: categories.length,
    },
    categories,
  };
}

export const demoAdapter = {
  async getPharmacyProfile(): Promise<PharmacyProfileDTO> {
    return readState().pharmacy;
  },

  async getDrugLicense(): Promise<DrugLicenseDTO> {
    return readState().license;
  },

  async getPharmacist(): Promise<PharmacistDTO> {
    return readState().pharmacist;
  },

  async getSummaryAndCategories() {
    return computeSummary(readState().medicines);
  },

  async getFeaturedMedicines(limit = 6): Promise<MedicineDTO[]> {
    return readState()
      .medicines.filter((m) => !m.isArchived && m.stockStatus !== "out_of_stock")
      .sort((a, b) => b.lastUpdatedAt.localeCompare(a.lastUpdatedAt))
      .slice(0, limit);
  },

  async listMedicines(query: MedicineQuery): Promise<MedicineListResult> {
    const state = readState();
    const q = query.q?.trim().toLowerCase() ?? "";
    const category = query.category?.trim() ?? "";
    const status = query.status ?? "all";
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));

    const categorySet = new Set<string>();
    for (const m of state.medicines) {
      if (!m.isArchived) categorySet.add(m.category);
    }

    let filtered = state.medicines.filter((m) => {
      if (query.onlyArchived) return m.isArchived;
      if (!query.includeArchived && m.isArchived) return false;
      if (category && category !== "all" && m.category !== category) return false;
      if (status !== "all" && m.stockStatus !== status) return false;
      if (q) {
        const hay = `${m.name} ${m.brandName} ${m.genericName} ${m.manufacturer} ${m.category} ${m.strength}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (query.sort) {
      case "updated":
        filtered = [...filtered].sort((a, b) => b.lastUpdatedAt.localeCompare(a.lastUpdatedAt));
        break;
      case "stock":
        filtered = [...filtered].sort((a, b) => b.stockQuantity - a.stockQuantity);
        break;
      case "mrp_asc":
        filtered = [...filtered].sort((a, b) => (a.mrp ?? Number.MAX_SAFE_INTEGER) - (b.mrp ?? Number.MAX_SAFE_INTEGER));
        break;
      case "mrp_desc":
        filtered = [...filtered].sort((a, b) => (b.mrp ?? -1) - (a.mrp ?? -1));
        break;
      case "name":
      default:
        filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;

    return {
      items: filtered.slice(start, start + limit),
      total,
      page: safePage,
      limit,
      totalPages,
      categories: Array.from(categorySet).sort((a, b) => a.localeCompare(b)),
    };
  },

  async createMedicine(
    input: Omit<MedicineDTO, "id" | "stockStatus" | "isArchived" | "createdAt" | "lastUpdatedAt">,
    actorEmail: string
  ): Promise<MedicineDTO> {
    const state = readState();
    const now = new Date().toISOString();
    const medicine: MedicineDTO = {
      ...input,
      id: `med-${crypto.randomUUID().slice(0, 8)}`,
      stockStatus: computeStockStatus(input.stockQuantity, input.lowStockThreshold),
      isArchived: false,
      createdAt: now,
      lastUpdatedAt: now,
    };
    state.medicines.unshift(medicine);
    state.pharmacy.lastStockUpdatedAt = now;
    state.pharmacy.websiteLastUpdatedAt = now;
    pushActivity(state, {
      action: "MEDICINE_ADDED",
      entityType: "medicine",
      entityLabel: medicine.name,
      summary: `Added ${medicine.name} (${medicine.strength}) with quantity ${medicine.stockQuantity}.`,
      actorEmail,
    });
    writeState(state);
    return medicine;
  },

  async updateMedicine(
    id: string,
    input: Partial<Omit<MedicineDTO, "id" | "stockStatus" | "createdAt" | "lastUpdatedAt">>,
    actorEmail: string
  ): Promise<MedicineDTO | null> {
    const state = readState();
    const idx = state.medicines.findIndex((m) => m.id === id);
    if (idx === -1) return null;

    const current = state.medicines[idx];
    const now = new Date().toISOString();
    const nextQty = input.stockQuantity ?? current.stockQuantity;
    const nextThreshold = input.lowStockThreshold ?? current.lowStockThreshold;
    const updated: MedicineDTO = {
      ...current,
      ...input,
      stockQuantity: nextQty,
      lowStockThreshold: nextThreshold,
      stockStatus: computeStockStatus(nextQty, nextThreshold),
      lastUpdatedAt: now,
    };

    state.medicines[idx] = updated;
    state.pharmacy.lastStockUpdatedAt = now;
    state.pharmacy.websiteLastUpdatedAt = now;

    const action =
      input.isArchived !== undefined && input.isArchived !== current.isArchived
        ? input.isArchived
          ? "MEDICINE_ARCHIVED"
          : "MEDICINE_RESTORED"
        : input.stockQuantity !== undefined && Object.keys(input).length <= 2
          ? "STOCK_UPDATED"
          : "MEDICINE_EDITED";

    const summary =
      action === "MEDICINE_ARCHIVED"
        ? `Archived ${updated.name} (hidden from public inventory).`
        : action === "MEDICINE_RESTORED"
          ? `Restored ${updated.name} to active inventory.`
          : action === "STOCK_UPDATED"
            ? `Updated stock quantity to ${updated.stockQuantity} (${updated.stockStatus.replace("_", " ")}).`
            : `Updated details for ${updated.name} (${updated.strength}).`;

    pushActivity(state, {
      action,
      entityType: "medicine",
      entityLabel: updated.name,
      summary,
      actorEmail,
    });
    writeState(state);
    return updated;
  },

  async updatePharmacyProfile(
    input: Partial<PharmacyProfileDTO>,
    actorEmail: string
  ): Promise<PharmacyProfileDTO> {
    const state = readState();
    const now = new Date().toISOString();
    state.pharmacy = {
      ...state.pharmacy,
      ...input,
      id: state.pharmacy.id,
      logoUrl: state.pharmacy.logoUrl,
      logoUpdatedAt: state.pharmacy.logoUpdatedAt,
      lastStockUpdatedAt: state.pharmacy.lastStockUpdatedAt,
      isDemoData: state.pharmacy.isDemoData,
      websiteLastUpdatedAt: now,
    };
    pushActivity(state, {
      action: "PHARMACY_UPDATED",
      entityType: "pharmacy",
      entityLabel: state.pharmacy.name,
      summary: "Updated pharmacy profile, contact, or reminder settings.",
      actorEmail,
    });
    writeState(state);
    return state.pharmacy;
  },

  async updateDrugLicense(
    input: Omit<DrugLicenseDTO, "id" | "updatedAt">,
    actorEmail: string
  ): Promise<DrugLicenseDTO> {
    const state = readState();
    const now = new Date().toISOString();
    state.license = {
      ...state.license,
      ...input,
      updatedAt: now,
    };
    state.pharmacy.websiteLastUpdatedAt = now;
    pushActivity(state, {
      action: "LICENSE_UPDATED",
      entityType: "license",
      entityLabel: "Form 20 / Form 21",
      summary: `Updated drug license information (${input.form20Number}).`,
      actorEmail,
    });
    writeState(state);
    return state.license;
  },

  async updatePharmacist(
    input: Omit<PharmacistDTO, "id" | "updatedAt">,
    actorEmail: string
  ): Promise<PharmacistDTO> {
    const state = readState();
    const now = new Date().toISOString();
    state.pharmacist = {
      ...state.pharmacist,
      ...input,
      updatedAt: now,
    };
    state.pharmacy.websiteLastUpdatedAt = now;
    pushActivity(state, {
      action: "PHARMACIST_UPDATED",
      entityType: "pharmacist",
      entityLabel: input.fullName,
      summary: `Updated registered pharmacist details (${input.registrationNumber}).`,
      actorEmail,
    });
    writeState(state);
    return state.pharmacist;
  },

  async saveLogo(
    contentType: string,
    data: Buffer,
    actorEmail: string
  ): Promise<PharmacyProfileDTO> {
    const state = readState();
    const now = new Date().toISOString();
    state.logo = {
      contentType,
      base64: data.toString("base64"),
      updatedAt: now,
    };
    state.pharmacy.logoUrl = `/api/media/logo?v=${encodeURIComponent(now)}`;
    state.pharmacy.logoUpdatedAt = now;
    state.pharmacy.websiteLastUpdatedAt = now;
    pushActivity(state, {
      action: "LOGO_UPLOADED",
      entityType: "logo",
      entityLabel: "Pharmacy Logo",
      summary: `Uploaded new pharmacy logo (${contentType}).`,
      actorEmail,
    });
    writeState(state);
    return state.pharmacy;
  },

  async removeLogo(actorEmail: string): Promise<PharmacyProfileDTO> {
    const state = readState();
    const now = new Date().toISOString();
    state.logo = null;
    state.pharmacy.logoUrl = null;
    state.pharmacy.logoUpdatedAt = now;
    state.pharmacy.websiteLastUpdatedAt = now;
    pushActivity(state, {
      action: "LOGO_REMOVED",
      entityType: "logo",
      entityLabel: "Pharmacy Logo",
      summary: "Removed custom logo and restored default emblem.",
      actorEmail,
    });
    writeState(state);
    return state.pharmacy;
  },

  async getLogo(): Promise<MediaAssetDTO | null> {
    const state = readState();
    if (!state.logo) return null;
    return {
      contentType: state.logo.contentType,
      data: Buffer.from(state.logo.base64, "base64"),
      updatedAt: state.logo.updatedAt,
    };
  },

  async confirmWeeklyStockCheck(actorEmail: string, note?: string): Promise<PharmacyProfileDTO> {
    const state = readState();
    const now = new Date().toISOString();
    state.pharmacy.lastStockUpdatedAt = now;
    state.pharmacy.websiteLastUpdatedAt = now;
    pushActivity(state, {
      action: "WEEKLY_CHECK_CONFIRMED",
      entityType: "reminder",
      entityLabel: "Weekly Stock Review",
      summary: note?.trim()
        ? `Confirmed weekly stock check: ${note.trim().slice(0, 160)}`
        : "Confirmed weekly stock review; public stock update timestamp refreshed.",
      actorEmail,
    });
    writeState(state);
    return state.pharmacy;
  },

  async listActivity(limit = 50, entityType?: string): Promise<ActivityLogDTO[]> {
    const state = readState();
    const items =
      entityType && entityType !== "all"
        ? state.activities.filter((a) => a.entityType === entityType)
        : state.activities;
    return items.slice(0, Math.min(200, Math.max(1, limit)));
  },

  async findAdminByEmail(
    email: string
  ): Promise<(AdminUserDTO & { passwordHash: string }) | null> {
    const state = readState();
    if (state.admin.email.toLowerCase() === email.trim().toLowerCase()) {
      return state.admin;
    }
    return null;
  },

  async createSession(tokenHash: string, userId: string): Promise<void> {
    const state = readState();
    const now = Date.now();
    state.sessions = state.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now
    );
    state.sessions.push({
      tokenHash,
      userId,
      expiresAt: new Date(now + SESSION_TTL_MS).toISOString(),
    });
    writeState(state);
  },

  async getSessionUser(tokenHash: string): Promise<AdminUserDTO | null> {
    const state = readState();
    const session = state.sessions.find((s) => s.tokenHash === tokenHash);
    if (!session) return null;
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      state.sessions = state.sessions.filter((s) => s.tokenHash !== tokenHash);
      writeState(state);
      return null;
    }
    if (session.userId !== state.admin.id) return null;
    return {
      id: state.admin.id,
      email: state.admin.email,
      name: state.admin.name,
      role: "admin",
    };
  },

  async deleteSession(tokenHash: string): Promise<void> {
    const state = readState();
    state.sessions = state.sessions.filter((s) => s.tokenHash !== tokenHash);
    writeState(state);
  },

  async logAuthActivity(action: string, summary: string, actorEmail: string): Promise<void> {
    const state = readState();
    pushActivity(state, {
      action,
      entityType: "auth",
      entityLabel: "Admin Authentication",
      summary,
      actorEmail,
    });
    writeState(state);
  },
};
