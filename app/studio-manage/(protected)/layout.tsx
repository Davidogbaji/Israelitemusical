import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { verifyStoreOwner } from "@/lib/auth/owner";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const auth = await verifyStoreOwner();

  if (!auth.authorized) {
    if (auth.reason === "forbidden") {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      redirect("/studio-manage/login?error=forbidden");
    }

    if (auth.reason === "mfa_required") {
      redirect("/studio-manage/login?mfa=required");
    }

    redirect("/studio-manage/login");
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] lg:flex">
      <AdminSidebar
        ownerEmail={auth.user.email ?? "Store Owner"}
        mfaEnabled={auth.mfaEnabled}
      />
      <main className="flex-1 p-4 sm:p-6 lg:p-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
