import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ProductWhatsAppActions } from "@/components/whatsapp/WhatsAppButton";
import { cn } from "@/lib/utils/cn";
import { formatNaira } from "@/lib/utils/format";
import type { Product } from "@/types/database";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-sm border border-[#E5E0D8] bg-white transition-colors duration-150 hover:border-[#C9C1B5]">
      <div>
        {/* Image Frame */}
        <Link
          href={`/product/${product.slug}`}
          className="relative block aspect-[4/3] overflow-hidden border-b border-[#EFECE6] bg-[#FAF8F5]"
        >
          <Image
            src={product.main_image}
            alt={`${product.brand} ${product.name}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
          />

          {/* Condition & Stock Badges */}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <span
              className={cn(
                "rounded-sm px-2 py-0.5 text-[11px] font-medium tracking-wide",
                product.condition === "Brand New"
                  ? "bg-[#161513] text-white"
                  : "border border-[#D8D2C8] bg-white/95 text-[#161513]"
              )}
            >
              {product.condition}
            </span>
          </div>

          <div className="absolute right-3 top-3">
            <span
              className={cn(
                "rounded-sm px-2 py-0.5 text-[11px] font-medium",
                product.in_stock
                  ? "bg-[#F5EFE6] text-[#7D5D36] border border-[#E4D5BF]"
                  : "bg-[#F2EFE9] text-[#66625C] border border-[#DDD7CD]"
              )}
            >
              {product.in_stock ? "In Stock" : "Out of Stock"}
            </span>
          </div>
        </Link>

        {/* Product Info */}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium uppercase tracking-[0.1em] text-[#66625C]">
            <span className="truncate">{product.brand}</span>
            <span className="shrink-0 text-[#997447]">{product.category}</span>
          </div>

          <Link href={`/product/${product.slug}`} className="mt-1.5 block">
            <h3 className="line-clamp-2 font-[family-name:var(--font-manrope)] text-base font-semibold leading-snug text-[#161513] transition-colors group-hover:text-[#7D5D36]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-3 font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
            {formatNaira(product.price)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-2 border-t border-[#F0ECE5] bg-[#FCFBF9] p-4 sm:px-5">
        <ProductWhatsAppActions
          productName={product.name}
          brand={product.brand}
          price={product.price}
          productSlug={product.slug}
          inStock={product.in_stock}
          compact
        />
        <Link
          href={`/product/${product.slug}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#E5E0D8] bg-white px-3.5 py-2 text-xs font-medium text-[#161513] transition-colors hover:border-[#161513]"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
