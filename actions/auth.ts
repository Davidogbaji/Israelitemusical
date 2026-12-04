"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  checkRateLimit,
  extractClientIp,
  resetRateLimit,
} from "@/lib/security/rate-limit";
import { loginSchema, totpVerifySchema } from "@/lib/validation/auth";

export interface AuthActionResult {
  success: boolean;
  error?: string;
  mfaRequired?: boolean;
  factorId?: string;
}

export async function loginOwnerAction(
  input: unknown
): Promise<AuthActionResult> {
  const headerList = await headers();
  const clientIp = extractClientIp(headerList);
  const rateKey = `admin-login:${clientIp}`;

  const limit = checkRateLimit(rateKey, {
    maxAttempts: 6,
    windowMs: 15 * 60 * 1000, // 15 minutes
  });

  if (!limit.allowed) {
    return {
      success: false,
      error: `Too many login attempts. Please wait ${limit.retryAfterSeconds} seconds before trying again.`,
    };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      success: false,
      error:
        "Authentication service is not configured. Please set Supabase environment variables.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    console.error("loginOwnerAction signInWithPassword failed:", {
      status: error?.status,
      code: error?.code,
      message: error?.message,
    });

    const isNetworkError =
      error?.name === "AuthRetryableFetchError" ||
      error?.status === 0 ||
      (error?.message || "").toLowerCase().includes("fetch");

    return {
      success: false,
      error: isNetworkError
        ? "Unable to reach the authentication server right now. Please check your connection and try again."
        : "Invalid email or password. Confirm you are using your owner email and exact password.",
    };
  }

  // Verify explicit owner authorization immediately
  const configuredOwnerUuid = (process.env.STORE_OWNER_USER_ID || "").trim();
  const hasUuidLock =
    Boolean(configuredOwnerUuid) &&
    configuredOwnerUuid !== "00000000-0000-0000-0000-000000000000";

  if (hasUuidLock && data.user.id !== configuredOwnerUuid) {
    await supabase.auth.signOut();
    return {
      success: false,
      error:
        "Credentials verified, but this user UID does not match the server's STORE_OWNER_USER_ID environment variable. Update STORE_OWNER_USER_ID in Vercel / .env.local and redeploy.",
    };
  }

  const { data: isOwnerRpc } = await supabase.rpc("is_store_owner");
  const isOwnerMeta = data.user.app_metadata?.role === "owner";

  if (!isOwnerRpc && !isOwnerMeta) {
    await supabase.auth.signOut();
    return {
      success: false,
      error:
        "Credentials verified, but this user UID is not registered in the public.store_owners table.",
    };
  }

  // Check if TOTP MFA is enrolled and requires verification
  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  if (aalData?.nextLevel === "aal2" && aalData?.currentLevel !== "aal2") {
    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const verifiedTotp = factorsData?.totp?.find(
      (factor) => factor.status === "verified"
    );

    if (verifiedTotp) {
      return {
        success: false,
        mfaRequired: true,
        factorId: verifiedTotp.id,
      };
    }
  }

  resetRateLimit(rateKey);
  return { success: true };
}

export async function verifyOwnerTotpAction(
  input: unknown
): Promise<AuthActionResult> {
  const headerList = await headers();
  const clientIp = extractClientIp(headerList);
  const rateKey = `admin-totp:${clientIp}`;

  const limit = checkRateLimit(rateKey, {
    maxAttempts: 8,
    windowMs: 10 * 60 * 1000,
  });

  if (!limit.allowed) {
    return {
      success: false,
      error: `Too many verification attempts. Please try again in ${limit.retryAfterSeconds} seconds.`,
    };
  }

  const parsed = totpVerifySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid 6-digit code.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      success: false,
      error: "Authentication service is not configured.",
    };
  }

  const { data: challengeData, error: challengeError } =
    await supabase.auth.mfa.challenge({
      factorId: parsed.data.factorId,
    });

  if (challengeError || !challengeData) {
    return {
      success: false,
      error: "Unable to initiate MFA verification. Please sign in again.",
    };
  }

  const { error: verifyError } = await supabase.auth.mfa.verify({
    factorId: parsed.data.factorId,
    challengeId: challengeData.id,
    code: parsed.data.code,
  });

  if (verifyError) {
    return {
      success: false,
      error: "Invalid or expired verification code. Please check your authenticator app.",
    };
  }

  resetRateLimit(rateKey);
  return { success: true };
}

export async function logoutOwnerAction(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/studio-manage/login");
}
