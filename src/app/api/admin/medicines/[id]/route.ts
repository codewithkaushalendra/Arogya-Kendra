import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { unauthorizedResponse } from "@/lib/auth";
import { getAuthenticatedAdmin, updateMedicine } from "@/lib/store";
import { medicineSchema, stockQuickUpdateSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  const { id } = await context.params;
  if (!id || id.length > 80) {
    return NextResponse.json({ error: "Invalid medicine ID." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Decide between full edit and quick stock/archive update
  const isFullEdit = "name" in body && "genericName" in body;
  const parsed = isFullEdit
    ? medicineSchema.safeParse(body)
    : stockQuickUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message || "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const updated = await updateMedicine(id, parsed.data, auth.user.email);
    if (!updated) {
      return NextResponse.json({ error: "Medicine not found." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/stock");
    revalidatePath("/search");
    return NextResponse.json({ medicine: updated });
  } catch (error) {
    console.error("Admin update medicine error:", error);
    return NextResponse.json(
      { error: "Unable to update medicine record." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  // Soft archive only — preserves audit trail & allows restore.
  const auth = await getAuthenticatedAdmin();
  if (!auth) return unauthorizedResponse();

  const { id } = await context.params;
  try {
    const updated = await updateMedicine(id, { isArchived: true }, auth.user.email);
    if (!updated) {
      return NextResponse.json({ error: "Medicine not found." }, { status: 404 });
    }
    revalidatePath("/");
    revalidatePath("/stock");
    revalidatePath("/search");
    return NextResponse.json({ medicine: updated });
  } catch (error) {
    console.error("Admin archive medicine error:", error);
    return NextResponse.json(
      { error: "Unable to archive medicine." },
      { status: 500 }
    );
  }
}
