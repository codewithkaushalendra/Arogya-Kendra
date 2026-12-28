"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";

interface AdminLoginFormProps {
  isDemo: boolean;
  demoEmail?: string;
  demoPassword?: string;
  storeName: string;
}

export function AdminLoginForm({
  isDemo,
  demoEmail,
  demoPassword,
  storeName,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(isDemo && demoEmail ? demoEmail : "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Sign in failed.");
        setSubmitting(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md space-y-6">
      <div className="text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand)] text-white shadow-xs">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--ink-primary)] tracking-tight">
          Admin Sign In
        </h1>
        <p className="text-sm text-[var(--ink-secondary)]">
          {storeName} — Inventory &amp; Store Management
        </p>
      </div>

      {isDemo && demoEmail && demoPassword ? (
        <div className="rounded-xl border border-[var(--demo-border)] bg-[var(--demo-bg)] p-4 text-xs text-[var(--demo-ink)] space-y-2">
          <p className="font-semibold flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Demo Environment Credentials
          </p>
          <div className="font-mono space-y-0.5 text-[11px]">
            <p>Email: {demoEmail}</p>
            <p>Password: {demoPassword}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail(demoEmail);
              setPassword(demoPassword);
            }}
            className="mt-1 inline-flex rounded-md border border-[#d6b85a] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#6b4500] hover:bg-[#fffdf5]"
          >
            Fill demo credentials
          </button>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8 shadow-sm space-y-5"
      >
        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-[#f5c2c0] bg-[#fdecec] px-3.5 py-2.5 text-sm text-[#9f2525]"
          >
            {error}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <label
            htmlFor="admin-email"
            className="block text-sm font-semibold text-[var(--ink-primary)]"
          >
            Email address
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full min-h-[46px] rounded-lg border border-[var(--border-strong)] bg-white px-3.5 text-[15px] text-[var(--ink-primary)]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="admin-password"
            className="block text-sm font-semibold text-[var(--ink-primary)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[46px] rounded-lg border border-[var(--border-strong)] bg-white pl-3.5 pr-11 text-[15px] text-[var(--ink-primary)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] rounded-xl bg-[var(--brand)] text-sm font-semibold text-white hover:bg-[var(--brand-hover)] transition-colors disabled:opacity-70"
        >
          {submitting ? "Signing in…" : "Sign In to Dashboard"}
        </button>

        <div className="text-center pt-1">
          <Link
            href="/"
            className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand)]"
          >
            ← Back to public pharmacy website
          </Link>
        </div>
      </form>
    </div>
  );
}
