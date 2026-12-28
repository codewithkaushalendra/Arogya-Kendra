import { NextResponse } from "next/server";
import { unauthorizedResponse } from "@/lib/auth";
import { calculateWeeklyReminderStatus } from "@/lib/format";
import {
  getAuthenticatedAdmin,
  getDrugLicense,
  getInventorySummary,
  getPharmacyProfile,
  getPharmacist,
  listActivity,
} from "@/lib/store";

export async function GET() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  try {
    const [pharmacy, license, pharmacist, stats, activities] = await Promise.all([
      getPharmacyProfile(),
      getDrugLicense(),
      getPharmacist(),
      getInventorySummary(),
      listActivity(10),
    ]);

    const reminder = pharmacy
      ? calculateWeeklyReminderStatus({
          enabled: pharmacy.weeklyReminderEnabled,
          reminderDay: pharmacy.weeklyReminderDay,
          reminderNote: pharmacy.weeklyReminderNote,
          lastStockUpdatedAt: pharmacy.lastStockUpdatedAt,
        })
      : null;

    return NextResponse.json({
      user: auth.user,
      pharmacy,
      license,
      pharmacist,
      summary: stats.summary,
      categories: stats.categories,
      reminder,
      recentActivities: activities,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return NextResponse.json(
      { error: "Unable to load admin dashboard." },
      { status: 500 }
    );
  }
}
