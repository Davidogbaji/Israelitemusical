import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Package,
  PlusCircle,
  ShieldAlert,
  Star,
  XCircle,
} from "lucide-react";
import { verifyStoreOwner } from "@/lib/auth/owner";
import { getAdminDashboardStats } from "@/lib/queries/products";
import { formatNaira, formatShortDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [auth, stats] = await Promise.all([
    verifyStoreOwner(),
    getAdminDashboardStats(),
  ]);

  const statCards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: Package,
    },
    {
      label: "In-Stock Products",
      value: stats.inStockProducts,
      icon: CheckCircle2,
    },
    {
      label: "Out-of-Stock Products",
      value: stats.outOfStockProducts,
      icon: XCircle,
    },
    {
      label: "Featured Products",
      value: stats.featuredProducts,
      icon: Star,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
            Overview
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
            Inventory Dashboard
          </h1>
        </div>

        <Link
          href="/studio-manage/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#997447] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Security Notice if TOTP 2FA is not yet enabled */}
      {auth.authorized && !auth.mfaEnabled && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-sm border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Two-Factor Authentication (TOTP) Not Enabled
              </p>
              <p className="text-xs text-amber-900">
                Enable an authenticator app in Settings to secure owner sign-ins
                with 2FA.
              </p>
            </div>
          </div>
          <Link
            href="/studio-manage/settings"
            className="shrink-0 rounded-sm bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-950"
          >
            Enable 2FA
          </Link>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-sm border border-[#E5E0D8] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#66625C]">
                  {card.label}
                </p>
                <Icon className="h-4 w-4 text-[#997447]" />
              </div>
              <p className="mt-3 font-[family-name:var(--font-manrope)] text-3xl font-bold text-[#161513]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recently Added Products */}
      <div className="rounded-sm border border-[#E5E0D8] bg-white">
        <div className="flex items-center justify-between border-b border-[#EFECE6] px-6 py-4">
          <h2 className="font-[family-name:var(--font-manrope)] text-base font-bold text-[#161513]">
            Recently Added Products
          </h2>
          <Link
            href="/studio-manage/products"
            className="text-xs font-semibold uppercase tracking-wider text-[#997447] hover:underline"
          >
            Manage All
          </Link>
        </div>

        {stats.recentProducts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-[#66625C]">
              No products in inventory yet. Add your first instrument to begin.
            </p>
            <Link
              href="/studio-manage/products/new"
              className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#161513] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Add Product</span>
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#EFECE6]">
            {stats.recentProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-sm border border-[#E5E0D8] bg-[#FAF8F5]">
                    <Image
                      src={product.main_image}
                      alt={product.name}
                      fill
                      unoptimized
                      className="object-contain p-1"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#161513]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#66625C]">
                      {product.brand} &middot; {product.category} &middot;{" "}
                      {product.condition}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#161513]">
                      {formatNaira(product.price)}
                    </p>
                    <p className="text-xs text-[#66625C]">
                      Added {formatShortDate(product.created_at)}
                    </p>
                  </div>

                  <Link
                    href={`/studio-manage/products/${product.id}/edit`}
                    className="rounded-sm border border-[#D8D2C8] bg-white px-3 py-1.5 text-xs font-medium text-[#161513] hover:border-[#997447]"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
