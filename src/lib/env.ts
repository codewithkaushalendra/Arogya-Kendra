import type { DataMode } from "./types";

export function getDataMode(): DataMode {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri && mongoUri.length > 0) {
    return "mongo";
  }
  if (process.env.DEMO_MODE?.trim().toLowerCase() === "true") {
    return "demo";
  }
  return "unconfigured";
}

export function isDemoMode(): boolean {
  return getDataMode() === "demo";
}

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 24) {
    return secret;
  }
  if (getDataMode() === "demo") {
    // Ephemeral dev/demo fallback secret — never used when MONGODB_URI is configured in production.
    return "demo-only-local-ephemeral-session-key-change-in-production-2026";
  }
  throw new Error(
    "SESSION_SECRET environment variable must be set (minimum 24 characters) in non-demo environments."
  );
}

export function getPublicBaseUrl(fallbackOrigin?: string): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (fallbackOrigin) {
    return fallbackOrigin.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}
