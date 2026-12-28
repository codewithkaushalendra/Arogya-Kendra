/**
 * Explicit MongoDB seed / admin bootstrap script.
 *
 * Production usage (NO fake medical data):
 *   ADMIN_EMAIL=owner@yourstore.in ADMIN_PASSWORD="StrongPassword123!" MONGODB_URI="..." npx tsx scripts/seed.ts
 *
 * Demo usage (explicitly loads clearly labelled sample UP pharmacy data into MongoDB):
 *   MONGODB_URI="..." npx tsx scripts/seed.ts --demo
 */
import mongoose from "mongoose";
import { hashPassword } from "../src/lib/auth";
import {
  ActivityLogModel,
  AdminUserModel,
  DrugLicenseModel,
  MedicineModel,
  PharmacistModel,
  PharmacyProfileModel,
} from "../src/lib/models";
import { createDemoSeedState } from "../src/lib/store/demo-seed";

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error("ERROR: MONGODB_URI environment variable is required.");
    process.exit(1);
  }

  const includeDemoData = process.argv.includes("--demo");
  if (includeDemoData && process.env.NODE_ENV === "production") {
    console.error("REFUSED: Do not seed demo medical data when NODE_ENV=production.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@pharmacy.local").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!adminPassword || adminPassword.length < 10) {
    if (!includeDemoData) {
      console.error("ERROR: Provide ADMIN_PASSWORD (min 10 chars) to create the admin account.");
      process.exit(1);
    }
  }

  const finalPassword = adminPassword || "DemoAdmin@2026";
  await AdminUserModel.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        email: adminEmail,
        name: process.env.ADMIN_NAME || "Pharmacy Admin",
        passwordHash: hashPassword(finalPassword),
        role: "admin",
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );
  console.log(`Admin account ready: ${adminEmail}`);

  if (includeDemoData) {
    const demo = createDemoSeedState();
    await PharmacyProfileModel.findOneAndUpdate(
      { key: "primary" },
      { $setOnInsert: { ...demo.pharmacy, key: "primary", isDemoData: true } },
      { upsert: true }
    );
    await DrugLicenseModel.findOneAndUpdate(
      { key: "primary" },
      { $setOnInsert: { ...demo.license, key: "primary" } },
      { upsert: true }
    );
    await PharmacistModel.findOneAndUpdate(
      { key: "primary" },
      { $setOnInsert: { ...demo.pharmacist, key: "primary" } },
      { upsert: true }
    );

    const existingMedCount = await MedicineModel.countDocuments();
    if (existingMedCount === 0) {
      await MedicineModel.insertMany(
        demo.medicines.map(({ id: _id, ...rest }) => {
          void _id;
          return rest;
        })
      );
      console.log(`Inserted ${demo.medicines.length} clearly labelled demo medicines.`);
    } else {
      console.log(`Skipping demo medicines (${existingMedCount} already present).`);
    }

    await ActivityLogModel.create({
      action: "SEED_DEMO",
      entityType: "pharmacy",
      entityLabel: "Database Seed",
      summary: "Seeded clearly labelled demonstration records into MongoDB.",
      actorEmail: adminEmail,
    });
  } else {
    // Minimal blank pharmacy record for production onboarding (zero fake medical data).
    await PharmacyProfileModel.findOneAndUpdate(
      { key: "primary" },
      {
        $setOnInsert: {
          key: "primary",
          name: process.env.STORE_NAME || "Your Medical Store",
          tagline: "Independent Retail Pharmacy",
          aboutSummary: "Update store summary in the Admin Dashboard.",
          aboutStory: "Replace this placeholder with verified pharmacy details in Admin > Pharmacy.",
          services: ["In-store medicine availability check", "Registered pharmacist counter guidance"],
          addressLine1: "Enter shop address in Admin Dashboard",
          city: "City",
          district: "District",
          state: "Uttar Pradesh",
          pinCode: "000000",
          phone: "+91 00000 00000",
          whatsapp: "+91 00000 00000",
          email: adminEmail,
          openingHours: "Update opening hours in Admin Dashboard",
          isDemoData: false,
        },
      },
      { upsert: true }
    );
    console.log("Production setup complete (no demo medical records inserted).");
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
