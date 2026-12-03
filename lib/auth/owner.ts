import type { User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type OwnerAuthResult =
  | {
      authorized: true;
      user: User;
      mfaEnabled: boolean;
      aal: string;
    }
  | {
      authorized: false;
      reason:
        | "unconfigured"
        | "unauthenticated"
        | "forbidden"
        | "mfa_required";
      user?: User;
    };

function getConfiguredOwnerUuid(): string | null {
  const raw = (process.env.STORE_OWNER_USER_ID || "").trim();
  if (!raw || raw === "00000000-0000-0000-0000-000000000000") {
    return null;
  }
  return raw;
}

/**
 * Performs strict server-side verification of the authenticated store owner.
 * Never assumes any generic authenticated user is the owner.
 */
export async function verifyStoreOwner(): Promise<OwnerAuthResult> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { authorized: false, reason: "unconfigured" };
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { authorized: false, reason: "unauthenticated" };
  }

  // 1. Check optional explicit UUID environment lock
  const configuredOwnerUuid = getConfiguredOwnerUuid();
  if (configuredOwnerUuid && user.id !== configuredOwnerUuid) {
    return { authorized: false, reason: "forbidden", user };
  }

  // 2. Verify owner status via database RLS helper or app_metadata role
  const hasOwnerMetadataRole = user.app_metadata?.role === "owner";
  const { data: isOwnerRpc, error: rpcError } =
    await supabase.rpc("is_store_owner");

  const isExplicitOwner =
    Boolean(isOwnerRpc) || (rpcError ? hasOwnerMetadataRole : false);

  if (!isExplicitOwner) {
    return { authorized: false, reason: "forbidden", user };
  }

  // 3. Enforce TOTP MFA verification if the owner has enrolled a TOTP factor
  const { data: aalData } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  const currentLevel = aalData?.currentLevel ?? "aal1";
  const nextLevel = aalData?.nextLevel ?? "aal1";

  if (nextLevel === "aal2" && currentLevel !== "aal2") {
    return { authorized: false, reason: "mfa_required", user };
  }

  return {
    authorized: true,
    user,
    mfaEnabled: nextLevel === "aal2",
    aal: currentLevel,
  };
}
