import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { verifyStoreOwner } from "@/lib/auth/owner";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  const redirectParam =
    typeof params.redirect === "string" ? params.redirect : "/studio-manage";
  const errorParam = typeof params.error === "string" ? params.error : null;

  const configured = isSupabaseConfigured();

  if (configured) {
    const auth = await verifyStoreOwner();
    if (auth.authorized) {
      redirect("/studio-manage");
    }

    let initialFactorId: string | null = null;
    if (auth.reason === "mfa_required") {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const { data: factorsData } = await supabase.auth.mfa.listFactors();
        const verifiedTotp = factorsData?.totp?.find(
          (f) => f.status === "verified"
        );
        initialFactorId = verifiedTotp?.id ?? null;
      }
    }

    const initialError =
      errorParam === "forbidden"
        ? "Access denied. This account is not authorized as store owner."
        : null;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 py-12">
        <LoginForm
          initialMfaFactorId={initialFactorId}
          initialError={initialError}
          redirectTo={redirectParam}
        />
        <Link
          href="/"
          className="mt-6 text-xs font-medium text-[#66625C] hover:text-[#161513]"
        >
          Return to Public Storefront
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] px-4 py-12">
      <div className="w-full max-w-lg rounded-sm border border-[#E5E0D8] bg-white p-8">
        <h1 className="font-[family-name:var(--font-manrope)] text-xl font-bold text-[#161513]">
          Supabase Configuration Required
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#66625C]">
          Owner authentication requires a connected Supabase project. Set{" "}
          <code className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_URL
          </code>
          ,{" "}
          <code className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>
          , and{" "}
          <code className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-xs">
            STORE_OWNER_USER_ID
          </code>{" "}
          in <code className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-xs">.env.local</code>,
          run <code className="rounded bg-[#F2EFE9] px-1.5 py-0.5 text-xs">database/schema.sql</code>,
          and restart the server.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-sm bg-[#161513] px-5 py-2.5 text-sm font-medium text-white"
        >
          Return to Storefront
        </Link>
      </div>
    </div>
  );
}
