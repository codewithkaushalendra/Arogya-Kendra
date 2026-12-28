import { Suspense } from "react";
import { connection } from "next/server";
import { DemoBanner } from "@/components/public/DemoBanner";
import { SetupNotice } from "@/components/public/SetupNotice";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { getPublicOverview } from "@/lib/store";

async function PublicChrome({ children }: { children: React.ReactNode }) {
  await connection();
  const data = await getPublicOverview();

  if (data.mode === "unconfigured" || !data.pharmacy) {
    return <SetupNotice />;
  }

  return (
    <>
      <DemoBanner isDemo={data.mode === "demo" || data.pharmacy.isDemoData} />
      <SiteHeader
        name={data.pharmacy.name}
        city={data.pharmacy.city}
        state={data.pharmacy.state}
        phone={data.pharmacy.phone}
        logoUrl={data.pharmacy.logoUrl}
      />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <SiteFooter pharmacy={data.pharmacy} license={data.license} />
    </>
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-sm text-[var(--ink-muted)]">
          Loading pharmacy portal…
        </div>
      }
    >
      <PublicChrome>{children}</PublicChrome>
    </Suspense>
  );
}
