import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/store";

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user: auth.user });
}
