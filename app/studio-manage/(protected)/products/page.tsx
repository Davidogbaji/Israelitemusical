import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { InventoryTable } from "@/components/admin/InventoryTable";
import { getCatalogProducts } from "@/lib/queries/products";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const result = await getCatalogProducts({
    sort: "newest",
    page: 1,
    pageSize: 200,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
            Inventory Management
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
            Products ({result.totalCount})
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

      <InventoryTable products={result.products} />
    </div>
  );
}
