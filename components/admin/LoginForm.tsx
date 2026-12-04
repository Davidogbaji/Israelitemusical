"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { loginOwnerAction, verifyOwnerTotpAction } from "@/actions/auth";

interface LoginFormProps {
  initialMfaFactorId?: string | null;
  initialError?: string | null;
  redirectTo?: string;
}

export function LoginForm({
  initialMfaFactorId = null,
  initialError = null,
  redirectTo = "/studio-manage",
}: LoginFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [factorId, setFactorId] = useState<string | null>(initialMfaFactorId);
  const [error, setError] = useState<string | null>(initialError);

  const safeRedirect = redirectTo.startsWith("/studio-manage")
    ? redirectTo
    : "/studio-manage";

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await loginOwnerAction({ email, password });

      if (res.mfaRequired && res.factorId) {
        setFactorId(res.factorId);
        return;
      }

      if (!res.success) {
        setError(res.error ?? "Unable to sign in.");
        return;
      }

      router.push(safeRedirect);
      router.refresh();
    });
  };

  const handleTotpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!factorId) return;
    setError(null);

    startTransition(async () => {
      const res = await verifyOwnerTotpAction({
        factorId,
        code: totpCode,
      });

      if (!res.success) {
        setError(res.error ?? "Invalid authentication code.");
        return;
      }

      router.push(safeRedirect);
      router.refresh();
    });
  };

  return (
    <div className="w-full max-w-md rounded-sm border border-[#E5E0D8] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3 border-b border-[#EFECE6] pb-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#161513] text-[#FAF8F5]">
          {factorId ? (
            <ShieldCheck className="h-5 w-5 text-[#C59B67]" />
          ) : (
            <Lock className="h-5 w-5 text-[#C59B67]" />
          )}
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
            {factorId ? "Two-Factor Verification" : "Owner Portal Sign In"}
          </h1>
          <p className="text-xs text-[#66625C]">
            ISREALITES MUSICAL VENTURES Administration
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {!factorId ? (
        <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="owner-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Owner Email
            </label>
            <input
              id="owner-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@isrealitesmusical.com"
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="owner-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="owner-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] py-2.5 pl-3.5 pr-10 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66625C] hover:text-[#161513]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-sm bg-[#161513] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#997447] disabled:opacity-60"
          >
            {isPending ? "Verifying Credentials..." : "Sign In to Dashboard"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleTotpSubmit} className="mt-6 space-y-4">
          <p className="text-sm leading-relaxed text-[#66625C]">
            Enter the 6-digit verification code from your TOTP authenticator app
            to complete sign-in.
          </p>

          <div>
            <label
              htmlFor="totp-code"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              6-Digit Authenticator Code
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A867E]" />
              <input
                id="totp-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                autoFocus
                value={totpCode}
                onChange={(e) =>
                  setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] py-2.5 pl-10 pr-4 font-mono text-base tracking-[0.3em] text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending || totpCode.length !== 6}
            className="w-full rounded-sm bg-[#997447] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36] disabled:opacity-60"
          >
            {isPending ? "Verifying Code..." : "Verify & Continue"}
          </button>

          <button
            type="button"
            onClick={() => {
              setFactorId(null);
              setTotpCode("");
              setError(null);
            }}
            className="w-full text-center text-xs font-medium text-[#66625C] hover:text-[#161513]"
          >
            Back to Email &amp; Password
          </button>
        </form>
      )}
    </div>
  );
}
