import { NextRequest, NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearFailedLogin,
  generateSessionToken,
  hashToken,
  recordFailedLogin,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { getDataMode } from "@/lib/env";
import {
  createAdminSession,
  findAdminByEmail,
  logAuthActivity,
} from "@/lib/store";
import { loginSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  if (getDataMode() === "unconfigured") {
    return NextResponse.json(
      { error: "Database is not configured. Set MONGODB_URI or DEMO_MODE=true." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const rateKey = `${ip}:${email}`;
  const rate = checkLoginRateLimit(rateKey);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many failed attempts. Try again in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const admin = await findAdminByEmail(email);
    if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
      recordFailedLogin(rateKey);
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    clearFailedLogin(rateKey);
    const rawToken = generateSessionToken();
    const tokenHash = hashToken(rawToken);
    await createAdminSession(tokenHash, admin.id);
    await logAuthActivity("ADMIN_LOGIN", `Admin signed in (${admin.email}).`, admin.email);

    const response = NextResponse.json({
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
    setSessionCookie(response, rawToken);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now. Check server configuration." },
      { status: 500 }
    );
  }
}
