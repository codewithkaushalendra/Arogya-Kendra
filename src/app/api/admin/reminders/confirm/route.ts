import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { unauthorizedResponse } from "@/lib/auth";
import { calculateWeeklyReminderStatus } from "@/lib/format";
import { confirmWeeklyStockCheck, getAuthenticatedAdmin } from "@/lib/store";

export async function POST(req: NextRequest) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  let note = "";
  try {
    const body = (await req.json()) as { note?: string };
    if (typeof body?.note === "string") note = body.note.slice(0, 200);
  } catch {
    // Note is optional.
  }

  try {
    const pharmacy = await confirmWeeklyStockCheck(auth.user.email, note);
    if (!pharmacy) {
      return NextResponse.json({ error: "Pharmacy profile not initialized." }, { status: 404 });
    }
    const reminder = calculateWeeklyReminderStatus({
      enabled: pharmacy.weeklyReminderEnabled,
      reminderDay: pharmacy.weeklyReminderDay,
      reminderNote: pharmacy.weeklyReminderNote,
      lastStockUpdatedAt: pharmacy.lastStockUpdatedAt,
    });
    revalidatePath("/");
    revalidatePath("/stock");
    return NextResponse.json({ pharmacy, reminder });
  } catch (error) {
    console.error("Confirm weekly check error:", error);
    return NextResponse.json(
      { error: "Unable to confirm weekly stock check." },
      { status: 500 }
    );
  }
}
