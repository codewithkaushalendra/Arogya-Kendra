import {
  DEFAULT_LOW_STOCK_THRESHOLD,
  WEEKLY_DUE_SOON_DAYS,
  WEEKLY_REMINDER_DAYS,
} from "./constants";
import type { StockStatus, WeeklyReminderStatus } from "./types";

export function computeStockStatus(
  quantity: number,
  threshold: number = DEFAULT_LOW_STOCK_THRESHOLD
): StockStatus {
  if (!Number.isFinite(quantity) || quantity <= 0) return "out_of_stock";
  if (quantity <= Math.max(1, threshold)) return "limited";
  return "in_stock";
}

export function stockStatusLabel(status: StockStatus): string {
  switch (status) {
    case "in_stock":
      return "In Stock";
    case "limited":
      return "Limited Stock";
    case "out_of_stock":
      return "Out of Stock";
  }
}

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return "Ask at counter";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatISTDate(isoString: string | null | undefined): string {
  if (!isoString) return "Not updated yet";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Not updated yet";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function formatISTDateTime(isoString: string | null | undefined): string {
  if (!isoString) return "Not updated yet";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Not updated yet";
  return (
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    }).format(date) + " IST"
  );
}

export function formatPlainDate(isoOrDate: string | null | undefined): string {
  if (!isoOrDate) return "—";
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(date);
}

export function buildPhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return `tel:${digits}`;
}

export function buildWhatsAppHref(
  whatsapp: string,
  message?: string
): string {
  const digits = whatsapp.replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${normalized}${query}`;
}

export function calculateWeeklyReminderStatus(params: {
  enabled: boolean;
  reminderDay: string;
  reminderNote: string;
  lastStockUpdatedAt: string;
}): WeeklyReminderStatus {
  const last = new Date(params.lastStockUpdatedAt);
  const lastMs = Number.isNaN(last.getTime()) ? 0 : last.getTime();
  const nowMs = Date.now();
  const daysSinceUpdate =
    lastMs === 0 ? 999 : Math.max(0, Math.floor((nowMs - lastMs) / (1000 * 60 * 60 * 24)));
  const nextDue = new Date((lastMs || nowMs) + WEEKLY_REMINDER_DAYS * 24 * 60 * 60 * 1000);

  return {
    enabled: params.enabled,
    reminderDay: params.reminderDay,
    reminderNote: params.reminderNote,
    lastStockUpdatedAt: params.lastStockUpdatedAt,
    daysSinceUpdate,
    isOverdue: params.enabled && daysSinceUpdate >= WEEKLY_REMINDER_DAYS,
    isDueSoon:
      params.enabled &&
      daysSinceUpdate >= WEEKLY_DUE_SOON_DAYS &&
      daysSinceUpdate < WEEKLY_REMINDER_DAYS,
    nextDueDate: nextDue.toISOString(),
  };
}
