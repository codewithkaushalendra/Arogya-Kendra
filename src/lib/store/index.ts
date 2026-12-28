import { getRawSessionTokenFromCookies, hashToken } from "../auth";
import { getDataMode } from "../env";
import type {
  ActivityLogDTO,
  AdminUserDTO,
  DrugLicenseDTO,
  MediaAssetDTO,
  MedicineDTO,
  MedicineListResult,
  MedicineQuery,
  PharmacistDTO,
  PharmacyProfileDTO,
  PublicOverviewDTO,
} from "../types";
import { demoAdapter } from "./demo-adapter";
import { mongoAdapter } from "./mongo-adapter";

function activeAdapter() {
  const mode = getDataMode();
  if (mode === "mongo") return mongoAdapter;
  if (mode === "demo") return demoAdapter;
  return null;
}

const EMPTY_SUMMARY = {
  totalActive: 0,
  inStock: 0,
  limited: 0,
  outOfStock: 0,
  archived: 0,
  categoriesCount: 0,
};

export async function getPublicOverview(): Promise<PublicOverviewDTO> {
  const mode = getDataMode();
  const adapter = activeAdapter();
  if (!adapter) {
    return {
      mode,
      pharmacy: null,
      license: null,
      pharmacist: null,
      summary: EMPTY_SUMMARY,
      categories: [],
      featuredMedicines: [],
    };
  }

  const [pharmacy, license, pharmacist, stats, featuredMedicines] =
    await Promise.all([
      adapter.getPharmacyProfile(),
      adapter.getDrugLicense(),
      adapter.getPharmacist(),
      adapter.getSummaryAndCategories(),
      adapter.getFeaturedMedicines(6),
    ]);

  return {
    mode,
    pharmacy,
    license,
    pharmacist,
    summary: stats.summary,
    categories: stats.categories,
    featuredMedicines,
  };
}

export async function getPharmacyProfile(): Promise<PharmacyProfileDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) return null;
  return adapter.getPharmacyProfile();
}

export async function getDrugLicense(): Promise<DrugLicenseDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) return null;
  return adapter.getDrugLicense();
}

export async function getPharmacist(): Promise<PharmacistDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) return null;
  return adapter.getPharmacist();
}

export async function listMedicines(query: MedicineQuery): Promise<MedicineListResult> {
  const adapter = activeAdapter();
  if (!adapter) {
    return { items: [], total: 0, page: 1, limit: 20, totalPages: 1, categories: [] };
  }
  return adapter.listMedicines(query);
}

export async function getLogoAsset(): Promise<MediaAssetDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) return null;
  return adapter.getLogo();
}

export async function getInventorySummary() {
  const adapter = activeAdapter();
  if (!adapter) return { summary: EMPTY_SUMMARY, categories: [] };
  return adapter.getSummaryAndCategories();
}

export async function createMedicine(
  input: Omit<MedicineDTO, "id" | "stockStatus" | "isArchived" | "createdAt" | "lastUpdatedAt">,
  actorEmail: string
): Promise<MedicineDTO> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.createMedicine(input, actorEmail);
}

export async function updateMedicine(
  id: string,
  input: Partial<Omit<MedicineDTO, "id" | "stockStatus" | "createdAt" | "lastUpdatedAt">>,
  actorEmail: string
): Promise<MedicineDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.updateMedicine(id, input, actorEmail);
}

export async function updatePharmacyProfile(
  input: Partial<PharmacyProfileDTO>,
  actorEmail: string
): Promise<PharmacyProfileDTO> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.updatePharmacyProfile(input, actorEmail);
}

export async function updateDrugLicense(
  input: Omit<DrugLicenseDTO, "id" | "updatedAt">,
  actorEmail: string
): Promise<DrugLicenseDTO> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.updateDrugLicense(input, actorEmail);
}

export async function updatePharmacist(
  input: Omit<PharmacistDTO, "id" | "updatedAt">,
  actorEmail: string
): Promise<PharmacistDTO> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.updatePharmacist(input, actorEmail);
}

export async function saveLogoAsset(
  contentType: string,
  data: Buffer,
  actorEmail: string
): Promise<PharmacyProfileDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.saveLogo(contentType, data, actorEmail);
}

export async function removeLogoAsset(actorEmail: string): Promise<PharmacyProfileDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.removeLogo(actorEmail);
}

export async function confirmWeeklyStockCheck(
  actorEmail: string,
  note?: string
): Promise<PharmacyProfileDTO | null> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  return adapter.confirmWeeklyStockCheck(actorEmail, note);
}

export async function listActivity(
  limit = 50,
  entityType?: string
): Promise<ActivityLogDTO[]> {
  const adapter = activeAdapter();
  if (!adapter) return [];
  return adapter.listActivity(limit, entityType);
}

export async function findAdminByEmail(
  email: string
): Promise<(AdminUserDTO & { passwordHash: string }) | null> {
  const adapter = activeAdapter();
  if (!adapter) return null;
  return adapter.findAdminByEmail(email);
}

export async function createAdminSession(tokenHash: string, userId: string): Promise<void> {
  const adapter = activeAdapter();
  if (!adapter) throw new Error("Data store is not configured.");
  await adapter.createSession(tokenHash, userId);
}

export async function deleteAdminSession(tokenHash: string): Promise<void> {
  const adapter = activeAdapter();
  if (!adapter) return;
  await adapter.deleteSession(tokenHash);
}

export async function logAuthActivity(
  action: string,
  summary: string,
  actorEmail: string
): Promise<void> {
  const adapter = activeAdapter();
  if (!adapter) return;
  await adapter.logAuthActivity(action, summary, actorEmail);
}

export async function getAuthenticatedAdmin(): Promise<{
  user: AdminUserDTO;
  tokenHash: string;
} | null> {
  const adapter = activeAdapter();
  if (!adapter) return null;
  const rawToken = await getRawSessionTokenFromCookies();
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const user = await adapter.getSessionUser(tokenHash);
  if (!user) return null;
  return { user, tokenHash };
}
