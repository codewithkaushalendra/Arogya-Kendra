import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import {
  deleteAdminSession,
  getAuthenticatedAdmin,
  logAuthActivity,
} from "@/lib/store";

export async function POST() {
  try {
    const auth = await getAuthenticatedAdmin();
    if (auth) {
      await deleteAdminSession(auth.tokenHash);
      await logAuthActivity("ADMIN_LOGOUT", `Admin signed out (${auth.user.email}).`, auth.user.email);
    }
  } catch (error) {
    console.error("Logout error:", error);
  }

  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
