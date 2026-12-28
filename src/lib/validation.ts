import { z } from "zod";
import { DOSAGE_FORMS, MEDICINE_CATEGORIES, WEEKDAYS } from "./constants";

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isSafeMapEmbedUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === "www.google.com" ||
      host === "google.com" ||
      host === "maps.google.com" ||
      host === "www.openstreetmap.org"
    );
  } catch {
    return false;
  }
}

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(120),
  password: z.string().min(6, "Enter your password.").max(128),
});

export const medicineSchema = z.object({
  name: z.string().trim().min(2, "Medicine name is required.").max(140),
  brandName: z.string().trim().min(1, "Brand name is required.").max(120),
  genericName: z.string().trim().min(2, "Generic name / salt is required.").max(180),
  manufacturer: z.string().trim().min(2, "Manufacturer is required.").max(120),
  category: z.enum(MEDICINE_CATEGORIES, {
    message: "Select a valid category.",
  }),
  strength: z.string().trim().min(1, "Strength is required (e.g. 500 mg).").max(60),
  packSize: z.string().trim().min(1, "Pack size is required (e.g. Strip of 10 tablets).").max(80),
  dosageForm: z.enum(DOSAGE_FORMS).default("Tablet"),
  stockQuantity: z.coerce
    .number()
    .int("Stock quantity must be a whole number.")
    .min(0, "Quantity cannot be negative.")
    .max(100000, "Quantity looks too high."),
  lowStockThreshold: z.coerce
    .number()
    .int()
    .min(1, "Threshold must be at least 1.")
    .max(5000)
    .default(10),
  mrp: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((val) => {
      if (val === null || val === undefined || val === "") return null;
      const num = Number(val);
      return Number.isFinite(num) ? Math.round(num * 100) / 100 : NaN;
    })
    .refine((val) => val === null || (val >= 0 && val <= 100000), {
      message: "MRP must be between ₹0 and ₹1,00,000.",
    }),
  showMrp: z.boolean().default(true),
  notes: z.string().trim().max(300).default(""),
});

export const stockQuickUpdateSchema = z.object({
  stockQuantity: z.coerce
    .number()
    .int("Stock quantity must be a whole number.")
    .min(0, "Quantity cannot be negative.")
    .max(100000),
  lowStockThreshold: z.coerce.number().int().min(1).max(5000).optional(),
  isArchived: z.boolean().optional(),
});

export const pharmacyUpdateSchema = z.object({
  name: z.string().trim().min(2, "Pharmacy name is required.").max(120),
  tagline: z.string().trim().max(160).default(""),
  aboutSummary: z.string().trim().min(10, "Add a short summary.").max(400),
  aboutStory: z.string().trim().min(10, "Add store details.").max(2500),
  services: z
    .array(z.string().trim().min(2).max(120))
    .min(1, "List at least one in-store service.")
    .max(12),
  addressLine1: z.string().trim().min(3, "Address line 1 is required.").max(160),
  addressLine2: z.string().trim().max(160).default(""),
  city: z.string().trim().min(2, "City is required.").max(80),
  district: z.string().trim().min(2, "District is required.").max(80),
  state: z.string().trim().min(2).max(60).default("Uttar Pradesh"),
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit UP PIN code."),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid contact number.")
    .max(20)
    .regex(/^[\d+\-\s()]+$/, "Phone number contains invalid characters."),
  whatsapp: z
    .string()
    .trim()
    .min(10, "Enter a valid WhatsApp number.")
    .max(20)
    .regex(/^[\d+\-\s()]+$/, "WhatsApp number contains invalid characters."),
  email: z.string().trim().email("Enter a valid email address.").max(120),
  openingHours: z.string().trim().min(3, "Opening hours are required.").max(120),
  weeklyClosedDay: z.string().trim().max(40).default("Open all 7 days"),
  mapEmbedUrl: z
    .string()
    .trim()
    .max(800)
    .refine(isSafeMapEmbedUrl, "Use a valid HTTPS Google Maps embed URL.")
    .default(""),
  mapShareUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isSafeHttpUrl, "Use a valid HTTP/HTTPS Google Maps link.")
    .default(""),
  publicSiteUrl: z
    .string()
    .trim()
    .max(300)
    .refine(isSafeHttpUrl, "Use a valid HTTP/HTTPS website URL.")
    .default(""),
  weeklyReminderEnabled: z.boolean().default(true),
  weeklyReminderDay: z.enum(WEEKDAYS).default("Sunday"),
  weeklyReminderNote: z.string().trim().max(260).default(""),
  lowStockThresholdDefault: z.coerce.number().int().min(1).max(1000).default(10),
});

export const drugLicenseSchema = z.object({
  form20Number: z.string().trim().min(3, "Form 20 license number is required.").max(80),
  form21Number: z.string().trim().min(3, "Form 21 license number is required.").max(80),
  licenseHolderName: z.string().trim().min(2, "License holder name is required.").max(120),
  firmName: z.string().trim().min(2, "Registered firm name is required.").max(140),
  issuingAuthority: z.string().trim().min(3, "Issuing authority is required.").max(160),
  districtOffice: z.string().trim().min(2, "District office is required.").max(120),
  issueDate: z.string().trim().min(4, "Issue date is required.").max(30),
  validUntil: z.string().trim().min(4, "Validity date is required.").max(30),
  premisesAddress: z.string().trim().min(5, "Premises address is required.").max(300),
  statusNote: z.string().trim().max(200).default(""),
  verificationGuidance: z.string().trim().max(400).default(""),
});

export const pharmacistSchema = z.object({
  fullName: z.string().trim().min(2, "Pharmacist name is required.").max(120),
  qualification: z.string().trim().min(2, "Qualification is required.").max(100),
  registrationNumber: z.string().trim().min(3, "Registration number is required.").max(80),
  councilName: z.string().trim().min(3, "Pharmacy council name is required.").max(160),
  registrationValidUntil: z.string().trim().min(4, "Validity date is required.").max(30),
  dutyHours: z.string().trim().min(3, "Duty hours are required.").max(120),
  experienceYears: z.coerce.number().int().min(0).max(70),
  languagesSpoken: z.string().trim().max(120).default("Hindi, English"),
  bio: z.string().trim().max(600).default(""),
});
