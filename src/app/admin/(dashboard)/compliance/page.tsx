import { Suspense } from "react";
import { connection } from "next/server";
import { AdminComplianceClient } from "@/components/admin/AdminComplianceClient";
import { getDrugLicense, getPharmacist } from "@/lib/store";

async function ComplianceLoader() {
  await connection();
  const [license, pharmacist] = await Promise.all([
    getDrugLicense(),
    getPharmacist(),
  ]);

  const fallbackLicense = license ?? {
    id: "new",
    form20Number: "",
    form21Number: "",
    licenseHolderName: "",
    firmName: "",
    issuingAuthority: "Assistant Commissioner (Drugs), Uttar Pradesh",
    districtOffice: "",
    issueDate: "",
    validUntil: "",
    premisesAddress: "",
    statusNote: "",
    verificationGuidance: "",
    updatedAt: new Date().toISOString(),
  };

  const fallbackPharmacist = pharmacist ?? {
    id: "new",
    fullName: "",
    qualification: "B.Pharm",
    registrationNumber: "",
    councilName: "Uttar Pradesh State Pharmacy Council",
    registrationValidUntil: "",
    dutyHours: "",
    experienceYears: 0,
    languagesSpoken: "Hindi, English",
    bio: "",
    updatedAt: new Date().toISOString(),
  };

  return (
    <AdminComplianceClient
      initialLicense={fallbackLicense}
      initialPharmacist={fallbackPharmacist}
    />
  );
}

export default function AdminCompliancePage() {
  return (
    <Suspense fallback={<div className="text-sm text-[var(--ink-muted)]">Loading license &amp; pharmacist…</div>}>
      <ComplianceLoader />
    </Suspense>
  );
}
