import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

export async function createServerSupabaseClient() {
  const { url, anonKey, configured } = getSupabasePublicConfig();

  if (!configured) {
    return null;
  }

  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  const forwardedProto = headerList.get("x-forwarded-proto");
  const isHttps =
    forwardedProto === "https" ||
    (process.env.NODE_ENV === "production" &&
      (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://") &&
      forwardedProto !== "http");

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: "lax",
              secure: isHttps,
            });
          });
        } catch {
          // Called inside a Server Component where setting cookies is not permitted;
          // middleware handles session cookie refreshes.
        }
      },
    },
  });
}
