"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ExternalLink,
  FileBadge2,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  QrCode,
  Store,
  X,
} from "lucide-react";
import { PharmacyLogo } from "@/components/public/PharmacyLogo";
import type { AdminUserDTO } from "@/lib/types";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/medicines", label: "Medicines & Stock", icon: Pill },
  { href: "/admin/pharmacy", label: "Pharmacy & Logo", icon: Store },
  { href: "/admin/compliance", label: "License & Pharmacist", icon: FileBadge2 },
  { href: "/admin/qr-reminders", label: "QR & Reminders", icon: QrCode },
  { href: "/admin/activity", label: "Activity History", icon: Activity },
];

interface AdminShellProps {
  user: AdminUserDTO;
  storeName: string;
  logoUrl: string | null;
  isDemo: boolean;
  children: React.ReactNode;
}

export function AdminShell({
  user,
  storeName,
  logoUrl,
  isDemo,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  function renderNavItems() {
    return (
      <ul className="space-y-1">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[var(--brand-soft)] text-[var(--brand-deep)] font-semibold"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-subtle)]">
      {isDemo ? (
        <div className="no-print border-b border-[var(--demo-border)] bg-[var(--demo-bg)] px-4 py-1.5 text-center text-xs font-medium text-[var(--demo-ink)]">
          <strong>DEMO ADMIN MODE:</strong> Changes are stored locally in demo data.
        </div>
      ) : null}

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-[var(--border-subtle)] bg-white">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
            <PharmacyLogo logoUrl={logoUrl} name={storeName} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--ink-primary)]">
                {storeName}
              </p>
              <p className="text-[11px] font-medium text-[var(--brand)]">
                Admin Dashboard
              </p>
            </div>
          </div>

          <nav aria-label="Admin" className="flex-1 overflow-y-auto p-3">
            {renderNavItems()}
          </nav>

          <div className="border-t border-[var(--border-subtle)] p-3 space-y-2">
            <Link
              href="/"
              target="_blank"
              className="flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-muted)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Public Site
            </Link>
            <div className="px-2 pt-1">
              <p className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-[var(--ink-muted)]">
                {user.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[#9f2525] hover:bg-[#fdecec] transition-colors disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {loggingOut ? "Signing out…" : "Sign Out"}
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Header */}
          <header className="no-print lg:hidden sticky top-0 z-30 flex h-15 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-white px-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-expanded={drawerOpen}
                aria-label={drawerOpen ? "Close navigation" : "Open navigation"}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--ink-primary)]"
              >
                {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--ink-primary)]">
                  {storeName}
                </p>
                <p className="text-[11px] text-[var(--brand)] font-medium">Admin Panel</p>
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Site
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </header>

          {/* Mobile Drawer */}
          {drawerOpen ? (
            <div className="no-print lg:hidden border-b border-[var(--border-subtle)] bg-white px-4 py-3 shadow-sm space-y-3">
              <nav aria-label="Mobile admin">{renderNavItems()}</nav>
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--ink-primary)]">
                    {user.name}
                  </p>
                  <p className="truncate text-[11px] text-[var(--ink-muted)]">
                    {user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[#9f2525] hover:bg-[#fdecec]"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            </div>
          ) : null}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
