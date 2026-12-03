import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { FAQItem, StoreSettings } from "@/types/database";

const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  business_hours: "Contact us for details",
  delivery_info: "Contact us for details",
  warranty_policy: "Contact us for details",
  returns_policy: "Contact us for details",
  faqs: [],
  google_maps_url: "",
  updated_at: new Date().toISOString(),
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_SETTINGS;
  }

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_SETTINGS;
  }

  const rawFaqs: unknown[] = Array.isArray(data.faqs) ? data.faqs : [];
  const faqs: FAQItem[] = rawFaqs
    .filter(
      (item: unknown): item is { question: string; answer: string } =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as { question?: unknown }).question === "string" &&
        typeof (item as { answer?: unknown }).answer === "string"
    )
    .map((item: { question: string; answer: string }) => ({
      question: item.question,
      answer: item.answer,
    }));

  return {
    id: Number(data.id ?? 1),
    business_hours: String(data.business_hours || "Contact us for details"),
    delivery_info: String(data.delivery_info || "Contact us for details"),
    warranty_policy: String(data.warranty_policy || "Contact us for details"),
    returns_policy: String(data.returns_policy || "Contact us for details"),
    faqs,
    google_maps_url: String(data.google_maps_url || ""),
    updated_at: String(data.updated_at || new Date().toISOString()),
  };
}
