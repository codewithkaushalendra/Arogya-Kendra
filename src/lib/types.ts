export type DataMode = "mongo" | "demo" | "unconfigured";

export type StockStatus = "in_stock" | "limited" | "out_of_stock";

export interface PharmacyProfileDTO {
  id: string;
  name: string;
  tagline: string;
  aboutSummary: string;
  aboutStory: string;
  services: string[];
  addressLine1: string;
  addressLine2: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  phone: string;
  whatsapp: string;
  email: string;
  openingHours: string;
  weeklyClosedDay: string;
  mapEmbedUrl: string;
  mapShareUrl: string;
  logoUrl: string | null;
  logoUpdatedAt: string | null;
  publicSiteUrl: string;
  websiteLastUpdatedAt: string;
  lastStockUpdatedAt: string;
  weeklyReminderEnabled: boolean;
  weeklyReminderDay: string;
  weeklyReminderNote: string;
  lowStockThresholdDefault: number;
  isDemoData: boolean;
}

export interface DrugLicenseDTO {
  id: string;
  form20Number: string;
  form21Number: string;
  licenseHolderName: string;
  firmName: string;
  issuingAuthority: string;
  districtOffice: string;
  issueDate: string;
  validUntil: string;
  premisesAddress: string;
  statusNote: string;
  verificationGuidance: string;
  updatedAt: string;
}

export interface PharmacistDTO {
  id: string;
  fullName: string;
  qualification: string;
  registrationNumber: string;
  councilName: string;
  registrationValidUntil: string;
  dutyHours: string;
  experienceYears: number;
  languagesSpoken: string;
  bio: string;
  updatedAt: string;
}

export interface MedicineDTO {
  id: string;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  category: string;
  strength: string;
  packSize: string;
  dosageForm: string;
  stockQuantity: number;
  lowStockThreshold: number;
  stockStatus: StockStatus;
  mrp: number | null;
  showMrp: boolean;
  notes: string;
  isArchived: boolean;
  lastUpdatedAt: string;
  createdAt: string;
}

export interface MedicineQuery {
  q?: string;
  category?: string;
  status?: StockStatus | "all";
  includeArchived?: boolean;
  onlyArchived?: boolean;
  sort?: "name" | "updated" | "stock" | "mrp_asc" | "mrp_desc";
  page?: number;
  limit?: number;
}

export interface MedicineListResult {
  items: MedicineDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categories: string[];
}

export interface ActivityLogDTO {
  id: string;
  action: string;
  entityType: "medicine" | "pharmacy" | "license" | "pharmacist" | "logo" | "reminder" | "auth";
  entityLabel: string;
  summary: string;
  actorEmail: string;
  createdAt: string;
}

export interface WeeklyReminderStatus {
  enabled: boolean;
  reminderDay: string;
  reminderNote: string;
  lastStockUpdatedAt: string;
  daysSinceUpdate: number;
  isOverdue: boolean;
  isDueSoon: boolean;
  nextDueDate: string;
}

export interface InventorySummary {
  totalActive: number;
  inStock: number;
  limited: number;
  outOfStock: number;
  archived: number;
  categoriesCount: number;
}

export interface PublicOverviewDTO {
  mode: DataMode;
  pharmacy: PharmacyProfileDTO | null;
  license: DrugLicenseDTO | null;
  pharmacist: PharmacistDTO | null;
  summary: InventorySummary;
  categories: { name: string; count: number }[];
  featuredMedicines: MedicineDTO[];
}

export interface AdminUserDTO {
  id: string;
  email: string;
  name: string;
  role: "admin";
}

export interface MediaAssetDTO {
  contentType: string;
  data: Buffer;
  updatedAt: string;
}
