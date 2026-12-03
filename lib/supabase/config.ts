export function getSupabasePublicConfig(): {
  url: string;
  anonKey: string;
  configured: boolean;
} {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();

  const isPlaceholder =
    !url ||
    !anonKey ||
    url.includes("your-project-ref") ||
    anonKey.includes("your-supabase-anon-key");

  return {
    url,
    anonKey,
    configured: !isPlaceholder,
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig().configured;
}
