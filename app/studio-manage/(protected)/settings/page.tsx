import { MfaSettings } from "@/components/admin/MfaSettings";
import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";
import { getStoreSettings } from "@/lib/queries/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
          Configuration &amp; Security
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
          Store Settings &amp; Two-Factor Authentication
        </h1>
      </div>

      <MfaSettings />

      <StoreSettingsForm initialSettings={settings} />
    </div>
  );
}
