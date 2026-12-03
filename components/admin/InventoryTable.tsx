"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Edit3,
  Eye,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import {
  deleteProductAction,
  quickUpdateProductPriceAction,
  toggleProductFeaturedAction,
  toggleProductStockAction,
} from "@/actions/products";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils/cn";
import { formatNaira, formatShortDate } from "@/lib/utils/format";
import type { Product } from "@/types/database";

interface InventoryTableProps {
  products: Product[];
}

export function InventoryTable({ products }: InventoryTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [searchTerm, setSearchTerm] = useState("");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filteredProducts = products.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const handleSaveQuickPrice = (id: string) => {
    setError(null);
    setFeedback(null);
    startTransition(async () => {
      const res = await quickUpdateProductPriceAction({
        id,
        price: Number(priceDraft),
      });
      if (!res.success) {
        setError(res.error ?? "Unable to update price.");
        return;
      }
      setEditingPriceId(null);
      setFeedback("Product price updated.");
      router.refresh();
    });
  };

  const handleToggleStock = (product: Product) => {
    setError(null);
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleProductStockAction(product.id, !product.in_stock);
      if (!res.success) {
        setError(res.error ?? "Unable to update stock status.");
        return;
      }
      setFeedback(
        `"${product.name}" marked as ${!product.in_stock ? "In Stock" : "Out of Stock"}.`
      );
      router.refresh();
    });
  };

  const handleToggleFeatured = (product: Product) => {
    setError(null);
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleProductFeaturedAction(
        product.id,
        !product.is_featured
      );
      if (!res.success) {
        setError(res.error ?? "Unable to update featured status.");
        return;
      }
      setFeedback(
        `"${product.name}" ${!product.is_featured ? "added to" : "removed from"} featured items.`
      );
      router.refresh();
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setError(null);
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteProductAction(deleteTarget.id);
      if (!res.success) {
        setError(res.error ?? "Unable to delete product.");
        setDeleteTarget(null);
        return;
      }
      setFeedback(`"${deleteTarget.name}" and its uploaded images were removed.`);
      setDeleteTarget(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-sm border border-[#E5E0D8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A867E]" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter inventory by name, brand, category..."
            className="w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] py-2 pl-9 pr-3 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
          />
        </div>

        <p className="text-xs font-medium text-[#66625C]">
          Showing {filteredProducts.length} of {products.length} products
        </p>
      </div>

      {error && (
        <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {feedback && (
        <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-sm border border-[#E5E0D8] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5E0D8] bg-[#FAF8F5] text-xs font-semibold uppercase tracking-wider text-[#66625C]">
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Condition</th>
                <th className="px-4 py-3.5">Price (₦)</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Featured</th>
                <th className="px-4 py-3.5">Added</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-sm text-[#66625C]"
                  >
                    No products match your search.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-[#FAF8F5]/60"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-sm border border-[#E5E0D8] bg-[#FAF8F5]">
                          <Image
                            src={product.main_image}
                            alt={product.name}
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-semibold text-[#161513]">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#66625C]">
                            {product.brand}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[#423F3B]">
                      {product.category}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-2 py-0.5 text-xs font-medium text-[#161513]">
                        {product.condition}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      {editingPriceId === product.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="100"
                            value={priceDraft}
                            onChange={(e) => setPriceDraft(e.target.value)}
                            className="w-28 rounded-sm border border-[#997447] bg-white px-2 py-1 text-xs font-medium text-[#161513] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveQuickPrice(product.id)}
                            disabled={isPending}
                            aria-label="Save price"
                            className="rounded-sm bg-[#161513] p-1 text-white hover:bg-[#997447]"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPriceId(product.id);
                            setPriceDraft(String(product.price));
                          }}
                          title="Click to update price"
                          className="font-semibold text-[#161513] hover:text-[#997447] hover:underline"
                        >
                          {formatNaira(product.price)}
                        </button>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStock(product)}
                        disabled={isPending}
                        className={cn(
                          "rounded-sm px-2.5 py-1 text-xs font-semibold transition-colors",
                          product.in_stock
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                            : "border border-[#DDD7CD] bg-[#F2EFE9] text-[#66625C] hover:bg-[#E5E0D8]"
                        )}
                      >
                        {product.in_stock ? "In Stock" : "Out of Stock"}
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(product)}
                        disabled={isPending}
                        aria-label="Toggle featured"
                        className={cn(
                          "inline-flex items-center gap-1 rounded-sm border px-2 py-1 text-xs font-medium transition-colors",
                          product.is_featured
                            ? "border-[#E4D5BF] bg-[#F5EFE6] text-[#7D5D36]"
                            : "border-[#E5E0D8] bg-white text-[#8A867E] hover:text-[#161513]"
                        )}
                      >
                        <Star
                          className={cn(
                            "h-3.5 w-3.5",
                            product.is_featured && "fill-[#997447]"
                          )}
                        />
                        <span>{product.is_featured ? "Yes" : "No"}</span>
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#66625C]">
                      {formatShortDate(product.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="View Public Page"
                          className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#423F3B] hover:border-[#161513]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/studio-manage/products/${product.id}/edit`}
                          title="Edit Product"
                          className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#423F3B] hover:border-[#997447] hover:text-[#7D5D36]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          title="Delete Product"
                          className="rounded-sm border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}"? This also removes its uploaded images from storage.`
            : ""
        }
        confirmLabel="Delete Product"
        loading={isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
