import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const pharmacyProfileSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    name: { type: String, required: true, trim: true },
    tagline: { type: String, default: "", trim: true },
    aboutSummary: { type: String, required: true, trim: true },
    aboutStory: { type: String, required: true, trim: true },
    services: { type: [String], default: [] },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, default: "", trim: true },
    city: { type: String, required: true, trim: true },
    district: { type: String, required: true, trim: true },
    state: { type: String, default: "Uttar Pradesh", trim: true },
    pinCode: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    whatsapp: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    openingHours: { type: String, required: true, trim: true },
    weeklyClosedDay: { type: String, default: "Open all 7 days", trim: true },
    mapEmbedUrl: { type: String, default: "", trim: true },
    mapShareUrl: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: null },
    logoUpdatedAt: { type: Date, default: null },
    publicSiteUrl: { type: String, default: "", trim: true },
    websiteLastUpdatedAt: { type: Date, default: () => new Date() },
    lastStockUpdatedAt: { type: Date, default: () => new Date() },
    weeklyReminderEnabled: { type: Boolean, default: true },
    weeklyReminderDay: { type: String, default: "Sunday" },
    weeklyReminderNote: {
      type: String,
      default: "Review shelf stock, update quantities, and archive discontinued items.",
    },
    lowStockThresholdDefault: { type: Number, default: 10, min: 1 },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const drugLicenseSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    form20Number: { type: String, required: true, trim: true },
    form21Number: { type: String, required: true, trim: true },
    licenseHolderName: { type: String, required: true, trim: true },
    firmName: { type: String, required: true, trim: true },
    issuingAuthority: { type: String, required: true, trim: true },
    districtOffice: { type: String, required: true, trim: true },
    issueDate: { type: String, required: true, trim: true },
    validUntil: { type: String, required: true, trim: true },
    premisesAddress: { type: String, required: true, trim: true },
    statusNote: { type: String, default: "", trim: true },
    verificationGuidance: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

const pharmacistSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    fullName: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, trim: true },
    councilName: { type: String, required: true, trim: true },
    registrationValidUntil: { type: String, required: true, trim: true },
    dutyHours: { type: String, required: true, trim: true },
    experienceYears: { type: Number, default: 0, min: 0 },
    languagesSpoken: { type: String, default: "Hindi, English", trim: true },
    bio: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

const medicineSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    brandName: { type: String, required: true, trim: true, index: true },
    genericName: { type: String, required: true, trim: true, index: true },
    manufacturer: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    strength: { type: String, required: true, trim: true },
    packSize: { type: String, required: true, trim: true },
    dosageForm: { type: String, default: "Tablet", trim: true },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, required: true, min: 1, default: 10 },
    stockStatus: {
      type: String,
      enum: ["in_stock", "limited", "out_of_stock"],
      default: "in_stock",
      index: true,
    },
    mrp: { type: Number, default: null, min: 0 },
    showMrp: { type: Boolean, default: true },
    notes: { type: String, default: "", trim: true },
    isArchived: { type: Boolean, default: false, index: true },
    lastUpdatedAt: { type: Date, default: () => new Date(), index: true },
  },
  { timestamps: true }
);

medicineSchema.index({
  name: "text",
  brandName: "text",
  genericName: "text",
  manufacturer: "text",
  category: "text",
});

const adminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin"], default: "admin" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const adminSessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
);

const activityLogSchema = new Schema(
  {
    action: { type: String, required: true, trim: true },
    entityType: {
      type: String,
      enum: ["medicine", "pharmacy", "license", "pharmacist", "logo", "reminder", "auth"],
      required: true,
    },
    entityLabel: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    actorEmail: { type: String, required: true, trim: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activityLogSchema.index({ createdAt: -1 });

const mediaAssetSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "pharmacy-logo" },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

export type PharmacyProfileDoc = InferSchemaType<typeof pharmacyProfileSchema>;
export type DrugLicenseDoc = InferSchemaType<typeof drugLicenseSchema>;
export type PharmacistDoc = InferSchemaType<typeof pharmacistSchema>;
export type MedicineDoc = InferSchemaType<typeof medicineSchema>;
export type AdminUserDoc = InferSchemaType<typeof adminUserSchema>;
export type ActivityLogDoc = InferSchemaType<typeof activityLogSchema>;

export const PharmacyProfileModel: Model<PharmacyProfileDoc> =
  mongoose.models.PharmacyProfile ||
  mongoose.model<PharmacyProfileDoc>("PharmacyProfile", pharmacyProfileSchema);

export const DrugLicenseModel: Model<DrugLicenseDoc> =
  mongoose.models.DrugLicense ||
  mongoose.model<DrugLicenseDoc>("DrugLicense", drugLicenseSchema);

export const PharmacistModel: Model<PharmacistDoc> =
  mongoose.models.Pharmacist ||
  mongoose.model<PharmacistDoc>("Pharmacist", pharmacistSchema);

export const MedicineModel: Model<MedicineDoc> =
  mongoose.models.Medicine ||
  mongoose.model<MedicineDoc>("Medicine", medicineSchema);

export const AdminUserModel: Model<AdminUserDoc> =
  mongoose.models.AdminUser ||
  mongoose.model<AdminUserDoc>("AdminUser", adminUserSchema);

export const AdminSessionModel =
  mongoose.models.AdminSession ||
  mongoose.model("AdminSession", adminSessionSchema);

export const ActivityLogModel: Model<ActivityLogDoc> =
  mongoose.models.ActivityLog ||
  mongoose.model<ActivityLogDoc>("ActivityLog", activityLogSchema);

export const MediaAssetModel =
  mongoose.models.MediaAsset ||
  mongoose.model("MediaAsset", mediaAssetSchema);
