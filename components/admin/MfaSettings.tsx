"use client";

import { useEffect, useState } from "react";
import { KeyRound, ShieldAlert, ShieldCheck, Trash2 } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface VerifiedFactor {
  id: string;
  friendly_name?: string;
  created_at: string;
}

export function MfaSettings() {
  const [factors, setFactors] = useState<VerifiedFactor[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refreshFactors = async () => {
    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: listError } = await supabase.auth.mfa.listFactors();
      if (listError) {
        setError("Unable to load MFA status.");
      } else {
        setFactors(
          (data?.totp ?? []).filter((f) => f.status === "verified")
        );
      }
    } catch {
      setError("Supabase client is not configured.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const supabase = createBrowserSupabaseClient();
        const { data, error: listError } = await supabase.auth.mfa.listFactors();
        if (!active) return;
        if (listError) {
          setError("Unable to load MFA status.");
        } else {
          setFactors(
            (data?.totp ?? []).filter((f) => f.status === "verified")
          );
        }
      } catch {
        if (active) {
          setError("Supabase client is not configured.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void init();

    return () => {
      active = false;
    };
  }, []);

  const handleStartEnroll = async () => {
    setError(null);
    setStatusMessage(null);
    setEnrolling(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Isrealites Owner Authenticator",
      });

      if (enrollError || !data) {
        setError(enrollError?.message ?? "Failed to initiate TOTP enrollment.");
        setEnrolling(false);
        return;
      }

      setPendingFactorId(data.id);
      setQrSvg(data.totp.qr_code);
      setSecret(data.totp.secret);
    } catch {
      setError("Failed to start 2FA enrollment.");
    } finally {
      setEnrolling(false);
    }
  };

  const handleVerifyEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFactorId) return;
    setError(null);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data: challengeData, error: challengeError } =
        await supabase.auth.mfa.challenge({ factorId: pendingFactorId });

      if (challengeError || !challengeData) {
        setError(challengeError?.message ?? "Failed to challenge factor.");
        return;
      }

      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId: pendingFactorId,
        challengeId: challengeData.id,
        code: verifyCode.trim(),
      });

      if (verifyError) {
        setError("Invalid 6-digit code. Please check your authenticator app.");
        return;
      }

      setPendingFactorId(null);
      setQrSvg(null);
      setSecret(null);
      setVerifyCode("");
      setStatusMessage("Two-factor authentication (TOTP) is now enabled.");
      await refreshFactors();
    } catch {
      setError("Unable to verify authenticator code.");
    }
  };

  const handleUnenroll = async (factorId: string) => {
    setError(null);
    setStatusMessage(null);
    try {
      const supabase = createBrowserSupabaseClient();
      const { error: unenrollError } = await supabase.auth.mfa.unenroll({
        factorId,
      });

      if (unenrollError) {
        setError(unenrollError.message);
        return;
      }

      setStatusMessage("TOTP factor removed.");
      await refreshFactors();
    } catch {
      setError("Failed to remove TOTP factor.");
    }
  };

  return (
    <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#EFECE6] pb-4">
        <div>
          <h2 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
            Two-Factor Authentication (TOTP)
          </h2>
          <p className="mt-1 text-sm text-[#66625C]">
            Protect your owner portal with an authenticator app (Google
            Authenticator, 1Password, Authy).
          </p>
        </div>
        {factors.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Enabled
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-sm bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <ShieldAlert className="h-3.5 w-3.5" />
            Recommended
          </span>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="mt-4 rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {statusMessage}
        </div>
      )}

      {loading ? (
        <p className="mt-4 text-sm text-[#66625C]">Loading MFA status...</p>
      ) : factors.length > 0 ? (
        <div className="mt-5 space-y-3">
          {factors.map((factor) => (
            <div
              key={factor.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="h-4 w-4 text-[#997447]" />
                <div>
                  <p className="text-sm font-medium text-[#161513]">
                    {factor.friendly_name || "TOTP Authenticator"}
                  </p>
                  <p className="text-xs text-[#66625C]">
                    Active verification device
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleUnenroll(factor.id)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            </div>
          ))}
        </div>
      ) : qrSvg && pendingFactorId ? (
        <form onSubmit={handleVerifyEnroll} className="mt-5 space-y-4">
          <p className="text-sm text-[#423F3B]">
            1. Scan this QR code with your authenticator app, or enter the setup
            key manually.
          </p>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div
              className="rounded-sm border border-[#E5E0D8] bg-white p-3"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
            {secret && (
              <div className="rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] p-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#66625C]">
                  Manual Setup Secret
                </p>
                <code className="mt-1 block break-all font-mono text-xs text-[#161513]">
                  {secret}
                </code>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="enroll-totp-code"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              2. Enter 6-Digit Verification Code
            </label>
            <input
              id="enroll-totp-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={verifyCode}
              onChange={(e) =>
                setVerifyCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="000000"
              className="mt-1.5 w-48 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 font-mono text-base tracking-[0.25em] text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={verifyCode.length !== 6}
              className="rounded-sm bg-[#997447] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#7D5D36] disabled:opacity-60"
            >
              Confirm &amp; Activate 2FA
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingFactorId(null);
                setQrSvg(null);
                setSecret(null);
              }}
              className="rounded-sm border border-[#D8D2C8] bg-white px-4 py-2.5 text-sm font-medium text-[#161513]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-5">
          <button
            type="button"
            onClick={handleStartEnroll}
            disabled={enrolling}
            className="inline-flex items-center gap-2 rounded-sm bg-[#161513] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#997447] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{enrolling ? "Generating..." : "Set Up TOTP 2FA"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
