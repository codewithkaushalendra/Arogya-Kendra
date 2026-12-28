export const MEDICINE_CATEGORIES = [
  "Pain & Fever",
  "Cold, Cough & Allergy",
  "Digestive & Acidity",
  "Vitamins & Supplements",
  "Diabetes Care",
  "Heart & Blood Pressure",
  "Skin & Topical Care",
  "Eye & Ear Care",
  "First Aid & Antiseptic",
  "Mother & Baby Care",
  "ORS & Hydration",
  "General & Other",
] as const;

export const DOSAGE_FORMS = [
  "Tablet",
  "Capsule",
  "Syrup / Suspension",
  "Drops",
  "Ointment / Cream / Gel",
  "Powder / Sachet",
  "Spray",
  "Solution / Lotion",
  "Dressing / Bandage",
  "Other",
] as const;

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const UP_DISTRICTS_SAMPLE = [
  "Prayagraj",
  "Lucknow",
  "Varanasi",
  "Kanpur Nagar",
  "Agra",
  "Meerut",
  "Gorakhpur",
  "Bareilly",
  "Aligarh",
  "Moradabad",
  "Jhansi",
  "Ayodhya",
  "Mathura",
  "Noida (Gautam Buddha Nagar)",
  "Ghaziabad",
] as const;

export const DEFAULT_LOW_STOCK_THRESHOLD = 10;
export const WEEKLY_REMINDER_DAYS = 7;
export const WEEKLY_DUE_SOON_DAYS = 5;
export const SESSION_COOKIE_NAME = "rx_admin_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
export const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
