import { SESSION_TTL_MS } from "../constants";
import { connectMongo } from "../db/mongoose";
import { computeStockStatus } from "../format";
import {
  ActivityLogModel,
  AdminSessionModel,
  AdminUserModel,
  DrugLicenseModel,
  MediaAssetModel,
  MedicineModel,
  PharmacistModel,
  PharmacyProfileModel,
} from "../models";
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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toIso(value: Date | string | null | undefined): string {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : String(value);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPharmacy(doc: any): PharmacyProfileDTO {
  return {
    id: String(doc._id),
    name: doc.name,
    tagline: doc.tagline ?? "",
    aboutSummary: doc.aboutSummary,
    aboutStory: doc.aboutStory,
    services: Array.isArray(doc.services) ? doc.services : [],
    addressLine1: doc.addressLine1,
    addressLine2: doc.addressLine2 ?? "",
    city: doc.city,
    district: doc.district,
    state: doc.state ?? "Uttar Pradesh",
    pinCode: doc.pinCode,
    phone: doc.phone,
    whatsapp: doc.whatsapp,
    email: doc.email,
    openingHours: doc.openingHours,
    weeklyClosedDay: doc.weeklyClosedDay ?? "Open all 7 days",
    mapEmbedUrl: doc.mapEmbedUrl ?? "",
    mapShareUrl: doc.mapShareUrl ?? "",
    logoUrl: doc.logoUrl ?? null,
    logoUpdatedAt: doc.logoUpdatedAt ? toIso(doc.logoUpdatedAt) : null,
    publicSiteUrl: doc.publicSiteUrl ?? "",
    websiteLastUpdatedAt: toIso(doc.websiteLastUpdatedAt),
    lastStockUpdatedAt: toIso(doc.lastStockUpdatedAt),
    weeklyReminderEnabled: Boolean(doc.weeklyReminderEnabled),
    weeklyReminderDay: doc.weeklyReminderDay ?? "Sunday",
    weeklyReminderNote: doc.weeklyReminderNote ?? "",
    lowStockThresholdDefault: doc.lowStockThresholdDefault ?? 10,
    isDemoData: Boolean(doc.isDemoData),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapLicense(doc: any): DrugLicenseDTO {
  return {
    id: String(doc._id),
    form20Number: doc.form20Number,
    form21Number: doc.form21Number,
    licenseHolderName: doc.licenseHolderName,
    firmName: doc.firmName,
    issuingAuthority: doc.issuingAuthority,
    districtOffice: doc.districtOffice,
    issueDate: doc.issueDate,
    validUntil: doc.validUntil,
    premisesAddress: doc.premisesAddress,
    statusNote: doc.statusNote ?? "",
    verificationGuidance: doc.verificationGuidance ?? "",
    updatedAt: toIso(doc.updatedAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPharmacist(doc: any): PharmacistDTO {
  return {
    id: String(doc._id),
    fullName: doc.fullName,
    qualification: doc.qualification,
    registrationNumber: doc.registrationNumber,
    councilName: doc.councilName,
    registrationValidUntil: doc.registrationValidUntil,
    dutyHours: doc.dutyHours,
    experienceYears: doc.experienceYears ?? 0,
    languagesSpoken: doc.languagesSpoken ?? "Hindi, English",
    bio: doc.bio ?? "",
    updatedAt: toIso(doc.updatedAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapMedicine(doc: any): MedicineDTO {
  return {
    id: String(doc._id),
    name: doc.name,
    brandName: doc.brandName,
    genericName: doc.genericName,
    manufacturer: doc.manufacturer,
    category: doc.category,
    strength: doc.strength,
    packSize: doc.packSize,
    dosageForm: doc.dosageForm ?? "Tablet",
    stockQuantity: doc.stockQuantity ?? 0,
    lowStockThreshold: doc.lowStockThreshold ?? 10,
    stockStatus: doc.stockStatus ?? computeStockStatus(doc.stockQuantity, doc.lowStockThreshold),
    mrp: doc.mrp ?? null,
    showMrp: Boolean(doc.showMrp),
    notes: doc.notes ?? "",
    isArchived: Boolean(doc.isArchived),
    lastUpdatedAt: toIso(doc.lastUpdatedAt),
    createdAt: toIso(doc.createdAt),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapActivity(doc: any): ActivityLogDTO {
  return {
    id: String(doc._id),
    action: doc.action,
    entityType: doc.entityType,
    entityLabel: doc.entityLabel,
    summary: doc.summary,
    actorEmail: doc.actorEmail,
    createdAt: toIso(doc.createdAt),
  };
}

async function touchTimestamps(stockUpdated: boolean): Promise<void> {
  const now = new Date();
  const update: Record<string, Date> = { websiteLastUpdatedAt: now };
  if (stockUpdated) update.lastStockUpdatedAt = now;
  await PharmacyProfileModel.updateOne({ key: "primary" }, { $set: update });
}

export const mongoAdapter = {
  async getPharmacyProfile(): Promise<PharmacyProfileDTO | null> {
    await connectMongo();
    const doc = await PharmacyProfileModel.findOne({ key: "primary" }).lean();
    return doc ? mapPharmacy(doc) : null;
  },

  async getDrugLicense(): Promise<DrugLicenseDTO | null> {
    await connectMongo();
    const doc = await DrugLicenseModel.findOne({ key: "primary" }).lean();
    return doc ? mapLicense(doc) : null;
  },

  async getPharmacist(): Promise<PharmacistDTO | null> {
    await connectMongo();
    const doc = await PharmacistModel.findOne({ key: "primary" }).lean();
    return doc ? mapPharmacist(doc) : null;
  },

  async getSummaryAndCategories(): Promise<{
    summary: InventorySummary;
    categories: { name: string; count: number }[];
  }> {
    await connectMongo();
    const [statusCounts, catCounts, archivedCount] = await Promise.all([
      MedicineModel.aggregate([
        { $match: { isArchived: false } },
        { $group: { _id: "$stockStatus", count: { $sum: 1 } } },
      ]),
      MedicineModel.aggregate([
        { $match: { isArchived: false } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
      MedicineModel.countDocuments({ isArchived: true }),
    ]);

    const sMap = new Map<string, number>();
    for (const row of statusCounts) sMap.set(String(row._id), Number(row.count));

    const inStock = sMap.get("in_stock") ?? 0;
    const limited = sMap.get("limited") ?? 0;
    const outOfStock = sMap.get("out_of_stock") ?? 0;
    const categories = catCounts.map((r) => ({
      name: String(r._id),
      count: Number(r.count),
    }));

    return {
      summary: {
        totalActive: inStock + limited + outOfStock,
        inStock,
        limited,
        outOfStock,
        archived: archivedCount,
        categoriesCount: categories.length,
      },
      categories,
    };
  },

  async getFeaturedMedicines(limit = 6): Promise<MedicineDTO[]> {
    await connectMongo();
    const docs = await MedicineModel.find({
      isArchived: false,
      stockStatus: { $ne: "out_of_stock" },
    })
      .sort({ lastUpdatedAt: -1 })
      .limit(limit)
      .lean();
    return docs.map(mapMedicine);
  },

  async listMedicines(query: MedicineQuery): Promise<MedicineListResult> {
    await connectMongo();
    const filter: Record<string, unknown> = {};

    if (query.onlyArchived) {
      filter.isArchived = true;
    } else if (!query.includeArchived) {
      filter.isArchived = false;
    }

    if (query.category && query.category !== "all") {
      filter.category = query.category;
    }

    if (query.status && query.status !== "all") {
      filter.stockStatus = query.status;
    }

    const q = query.q?.trim();
    if (q) {
      const rx = new RegExp(escapeRegExp(q), "i");
      filter.$or = [
        { name: rx },
        { brandName: rx },
        { genericName: rx },
        { manufacturer: rx },
        { category: rx },
        { strength: rx },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { name: 1 };
    switch (query.sort) {
      case "updated":
        sortObj = { lastUpdatedAt: -1 };
        break;
      case "stock":
        sortObj = { stockQuantity: -1 };
        break;
      case "mrp_asc":
        sortObj = { mrp: 1, name: 1 };
        break;
      case "mrp_desc":
        sortObj = { mrp: -1, name: 1 };
        break;
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const skip = (page - 1) * limit;

    const [docs, total, categories] = await Promise.all([
      MedicineModel.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
      MedicineModel.countDocuments(filter),
      MedicineModel.distinct("category", { isArchived: false }),
    ]);

    return {
      items: docs.map(mapMedicine),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      categories: (categories as string[]).sort((a, b) => a.localeCompare(b)),
    };
  },

  async createMedicine(
    input: Omit<MedicineDTO, "id" | "stockStatus" | "isArchived" | "createdAt" | "lastUpdatedAt">,
    actorEmail: string
  ): Promise<MedicineDTO> {
    await connectMongo();
    const now = new Date();
    const created = await MedicineModel.create({
      ...input,
      stockStatus: computeStockStatus(input.stockQuantity, input.lowStockThreshold),
      isArchived: false,
      lastUpdatedAt: now,
    });
    await Promise.all([
      touchTimestamps(true),
      ActivityLogModel.create({
        action: "MEDICINE_ADDED",
        entityType: "medicine",
        entityLabel: created.name,
        summary: `Added ${created.name} (${created.strength}) with quantity ${created.stockQuantity}.`,
        actorEmail,
      }),
    ]);
    return mapMedicine(created);
  },

  async updateMedicine(
    id: string,
    input: Partial<Omit<MedicineDTO, "id" | "stockStatus" | "createdAt" | "lastUpdatedAt">>,
    actorEmail: string
  ): Promise<MedicineDTO | null> {
    await connectMongo();
    const existing = await MedicineModel.findById(id);
    if (!existing) return null;

    const wasArchived = existing.isArchived;
    Object.assign(existing, input);
    existing.stockStatus = computeStockStatus(
      existing.stockQuantity,
      existing.lowStockThreshold
    );
    existing.lastUpdatedAt = new Date();
    await existing.save();

    const action =
      input.isArchived !== undefined && input.isArchived !== wasArchived
        ? input.isArchived
          ? "MEDICINE_ARCHIVED"
          : "MEDICINE_RESTORED"
        : input.stockQuantity !== undefined && Object.keys(input).length <= 2
          ? "STOCK_UPDATED"
          : "MEDICINE_EDITED";

    const summary =
      action === "MEDICINE_ARCHIVED"
        ? `Archived ${existing.name} (hidden from public inventory).`
        : action === "MEDICINE_RESTORED"
          ? `Restored ${existing.name} to active inventory.`
          : action === "STOCK_UPDATED"
            ? `Updated stock quantity to ${existing.stockQuantity} (${existing.stockStatus.replace("_", " ")}).`
            : `Updated details for ${existing.name} (${existing.strength}).`;

    await Promise.all([
      touchTimestamps(true),
      ActivityLogModel.create({
        action,
        entityType: "medicine",
        entityLabel: existing.name,
        summary,
        actorEmail,
      }),
    ]);

    return mapMedicine(existing);
  },

  async updatePharmacyProfile(
    input: Partial<PharmacyProfileDTO>,
    actorEmail: string
  ): Promise<PharmacyProfileDTO> {
    await connectMongo();
    const safeUpdate = { ...input };
    delete safeUpdate.id;
    delete safeUpdate.logoUrl;
    delete safeUpdate.logoUpdatedAt;
    delete safeUpdate.lastStockUpdatedAt;
    delete safeUpdate.isDemoData;

    const doc = await PharmacyProfileModel.findOneAndUpdate(
      { key: "primary" },
      { $set: { ...safeUpdate, websiteLastUpdatedAt: new Date() } },
      { upsert: true, new: true }
    ).lean();

    await ActivityLogModel.create({
      action: "PHARMACY_UPDATED",
      entityType: "pharmacy",
      entityLabel: doc.name,
      summary: "Updated pharmacy profile, contact, or reminder settings.",
      actorEmail,
    });

    return mapPharmacy(doc);
  },

  async updateDrugLicense(
    input: Omit<DrugLicenseDTO, "id" | "updatedAt">,
    actorEmail: string
  ): Promise<DrugLicenseDTO> {
    await connectMongo();
    const doc = await DrugLicenseModel.findOneAndUpdate(
      { key: "primary" },
      { $set: input },
      { upsert: true, new: true }
    ).lean();

    await Promise.all([
      touchTimestamps(false),
      ActivityLogModel.create({
        action: "LICENSE_UPDATED",
        entityType: "license",
        entityLabel: "Form 20 / Form 21",
        summary: `Updated drug license information (${input.form20Number}).`,
        actorEmail,
      }),
    ]);

    return mapLicense(doc);
  },

  async updatePharmacist(
    input: Omit<PharmacistDTO, "id" | "updatedAt">,
    actorEmail: string
  ): Promise<PharmacistDTO> {
    await connectMongo();
    const doc = await PharmacistModel.findOneAndUpdate(
      { key: "primary" },
      { $set: input },
      { upsert: true, new: true }
    ).lean();

    await Promise.all([
      touchTimestamps(false),
      ActivityLogModel.create({
        action: "PHARMACIST_UPDATED",
        entityType: "pharmacist",
        entityLabel: input.fullName,
        summary: `Updated registered pharmacist details (${input.registrationNumber}).`,
        actorEmail,
      }),
    ]);

    return mapPharmacist(doc);
  },

  async saveLogo(
    contentType: string,
    data: Buffer,
    actorEmail: string
  ): Promise<PharmacyProfileDTO | null> {
    await connectMongo();
    const now = new Date();
    await MediaAssetModel.findOneAndUpdate(
      { key: "pharmacy-logo" },
      { $set: { contentType, data } },
      { upsert: true, new: true }
    );
    const doc = await PharmacyProfileModel.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          logoUrl: `/api/media/logo?v=${encodeURIComponent(now.toISOString())}`,
          logoUpdatedAt: now,
          websiteLastUpdatedAt: now,
        },
      },
      { new: true }
    ).lean();

    await ActivityLogModel.create({
      action: "LOGO_UPLOADED",
      entityType: "logo",
      entityLabel: "Pharmacy Logo",
      summary: `Uploaded new pharmacy logo (${contentType}).`,
      actorEmail,
    });
    return doc ? mapPharmacy(doc) : null;
  },

  async removeLogo(actorEmail: string): Promise<PharmacyProfileDTO | null> {
    await connectMongo();
    const now = new Date();
    await MediaAssetModel.deleteOne({ key: "pharmacy-logo" });
    const doc = await PharmacyProfileModel.findOneAndUpdate(
      { key: "primary" },
      { $set: { logoUrl: null, logoUpdatedAt: now, websiteLastUpdatedAt: now } },
      { new: true }
    ).lean();

    await ActivityLogModel.create({
      action: "LOGO_REMOVED",
      entityType: "logo",
      entityLabel: "Pharmacy Logo",
      summary: "Removed custom logo and restored default emblem.",
      actorEmail,
    });
    return doc ? mapPharmacy(doc) : null;
  },

  async getLogo(): Promise<MediaAssetDTO | null> {
    await connectMongo();
    const doc = await MediaAssetModel.findOne({ key: "pharmacy-logo" }).lean();
    if (!doc || !doc.data) return null;
    const raw = doc.data as unknown as { buffer?: Uint8Array } | Buffer;
    const buffer = Buffer.isBuffer(raw)
      ? raw
      : Buffer.from(raw instanceof Uint8Array ? raw : (raw.buffer ?? []));
    return {
      contentType: String(doc.contentType),
      data: buffer,
      updatedAt: toIso((doc as { updatedAt?: Date }).updatedAt),
    };
  },

  async confirmWeeklyStockCheck(
    actorEmail: string,
    note?: string
  ): Promise<PharmacyProfileDTO | null> {
    await connectMongo();
    const now = new Date();
    const doc = await PharmacyProfileModel.findOneAndUpdate(
      { key: "primary" },
      { $set: { lastStockUpdatedAt: now, websiteLastUpdatedAt: now } },
      { new: true }
    ).lean();

    await ActivityLogModel.create({
      action: "WEEKLY_CHECK_CONFIRMED",
      entityType: "reminder",
      entityLabel: "Weekly Stock Review",
      summary: note?.trim()
        ? `Confirmed weekly stock check: ${note.trim().slice(0, 160)}`
        : "Confirmed weekly stock review; public stock update timestamp refreshed.",
      actorEmail,
    });
    return doc ? mapPharmacy(doc) : null;
  },

  async listActivity(limit = 50, entityType?: string): Promise<ActivityLogDTO[]> {
    await connectMongo();
    const allowedEntityTypes = new Set<ActivityLogDTO["entityType"]>([
      "medicine",
      "pharmacy",
      "license",
      "pharmacist",
      "logo",
      "reminder",
      "auth",
    ]);
    const filter =
      entityType &&
      entityType !== "all" &&
      allowedEntityTypes.has(entityType as ActivityLogDTO["entityType"])
        ? { entityType: entityType as ActivityLogDTO["entityType"] }
        : {};
    const docs = await ActivityLogModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(200, Math.max(1, limit)))
      .lean();
    return docs.map(mapActivity);
  },

  async findAdminByEmail(
    email: string
  ): Promise<(AdminUserDTO & { passwordHash: string }) | null> {
    await connectMongo();
    const doc = await AdminUserModel.findOne({
      email: email.trim().toLowerCase(),
      isActive: true,
    }).lean();
    if (!doc) return null;
    return {
      id: String(doc._id),
      email: doc.email,
      name: doc.name,
      role: "admin",
      passwordHash: doc.passwordHash,
    };
  },

  async createSession(tokenHash: string, userId: string): Promise<void> {
    await connectMongo();
    await AdminSessionModel.create({
      tokenHash,
      userId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    });
  },

  async getSessionUser(tokenHash: string): Promise<AdminUserDTO | null> {
    await connectMongo();
    const session = await AdminSessionModel.findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    }).lean();
    if (!session) return null;
    const user = await AdminUserModel.findById(session.userId).lean();
    if (!user || !user.isActive) return null;
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: "admin",
    };
  },

  async deleteSession(tokenHash: string): Promise<void> {
    await connectMongo();
    await AdminSessionModel.deleteOne({ tokenHash });
  },

  async logAuthActivity(
    action: string,
    summary: string,
    actorEmail: string
  ): Promise<void> {
    await connectMongo();
    await ActivityLogModel.create({
      action,
      entityType: "auth",
      entityLabel: "Admin Authentication",
      summary,
      actorEmail,
    });
  },
};
