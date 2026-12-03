import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/queries/products";

export const dynamic = "force-dynamic";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E5E0D8] pb-6">
        <Link
          href="/studio-manage/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66625C] hover:text-[#161513]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Inventory</span>
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
          Edit Product: {product.name}
        </h1>
      </div>

      <ProductForm mode="edit" initialProduct={product} />
    </div>
  );
}
