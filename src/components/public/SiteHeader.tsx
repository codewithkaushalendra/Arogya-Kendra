"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import { useState } from "react";
import { buildPhoneHref } from "@/lib/format";
import { PharmacyLogo } from "./PharmacyLogo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/stock", label: "Medicine Stock" },
  { href: "/search", label: "Search" },
  { href: "/pharmacist", label: "Pharmacist" },
  { href: "/drug-license", label: "Drug License" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

interface SiteHeaderProps {
  name: string;
  city: string;
  state: string;
  phone: string;
  logoUrl: string | null;
}

export function SiteHeader({ name, city, state, phone, logoUrl }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur-sm">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px]">
        <Link
          href="/"
          className="flex items-center gap-3 min-w-0 group focus-visible:rounded-lg"
        >
          <PharmacyLogo logoUrl={logoUrl} name={name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-[15px] sm:text-base font-bold text-[var(--ink-primary)] leading-tight group-hover:text-[var(--brand)] transition-colors">
              {name}
            </p>
            <p className="truncate text-xs text-[var(--ink-muted)] leading-tight">
              {city}, {state}
            </p>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[var(--brand-soft)] text-[var(--brand-deep)] font-semibold"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={buildPhoneHref(phone)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors whitespace-nowrap"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call Store</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-site-menu"
          aria-label="Mobile"
          className="lg:hidden border-t border-[var(--border-subtle)] bg-white px-4 pb-4 pt-2 shadow-sm"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-lg px-3 py-2 text-[15px] font-medium transition-colors ${
                      active
                        ? "bg-[var(--brand-soft)] text-[var(--brand-deep)] font-semibold"
                        : "text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <a
              href={buildPhoneHref(phone)}
              className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {phone}
            </a>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-subtle)] px-3 text-sm font-medium text-[var(--ink-secondary)]"
            >
              Admin
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
