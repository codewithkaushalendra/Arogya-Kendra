import type { DataMode } from "./types";

export function getDataMode(): DataMode {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (mongoUri && mongoUri.length > 0) {
    return "mongo";
  }
  const demoFlag = process.env.DEMO_MODE?.trim().toLowerCase();
  if (demoFlag === "false") {
    return "unconfigured";
  }
  // No MongoDB configured: run clearly labelled DEMO ENVIRONMENT (banner shown on every page).
  // Set MONGODB_URI for real production data, or DEMO_MODE=false to enforce the blank setup screen.
  return "demo";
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
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}
