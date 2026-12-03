"use server";

import { revalidatePath } from "next/cache";
import { verifyStoreOwner } from "@/lib/auth/owner";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { storeSettingsSchema } from "@/lib/validation/settings";
import type { ActionResponse } from "@/actions/products";

export async function updateStoreSettingsAction(
  input: unknown
): Promise<ActionResponse> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized. Owner authentication required." };
  }

  const parsed = storeSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid settings input.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { error } = await supabase
    .from("store_settings")
    .upsert(
      {
        id: 1,
        business_hours: parsed.data.business_hours,
        delivery_info: parsed.data.delivery_info,
        warranty_policy: parsed.data.warranty_policy,
        returns_policy: parsed.data.returns_policy,
        google_maps_url: parsed.data.google_maps_url,
        faqs: parsed.data.faqs,
      },
      { onConflict: "id" }
    );

  if (error) {
    return { success: false, error: "Unable to save store settings." };
  }

  revalidatePath("/about");
  revalidatePath("/studio-manage/settings");

  return { success: true };
}
