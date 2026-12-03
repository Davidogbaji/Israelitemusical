import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";

export function CategoryGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
            Departments
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
            Shop by Category
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#161513] transition-colors hover:text-[#997447]"
        >
          <span>Browse Complete Catalog</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUCT_CATEGORIES.map((category) => (
          <Link
            key={category.value}
            href={`/shop?category=${encodeURIComponent(category.value)}`}
            className="group flex flex-col overflow-hidden rounded-sm border border-[#E5E0D8] bg-white transition-colors hover:border-[#997447]"
          >
            <div className="relative aspect-[16/10] overflow-hidden border-b border-[#EFECE6] bg-[#F2EFE9]">
              <Image
                src={category.image}
                alt={category.homepageTitle}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="font-[family-name:var(--font-manrope)] text-lg font-semibold text-[#161513] transition-colors group-hover:text-[#7D5D36]">
                  {category.homepageTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#66625C]">
                  {category.shortDescription}
                </p>
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#997447]">
                <span>Explore {category.label}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
