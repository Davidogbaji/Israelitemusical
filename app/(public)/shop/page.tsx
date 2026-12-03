import { Suspense } from "react";
import type { Metadata } from "next";
import { AlertCircle, SearchX } from "lucide-react";
import { CatalogPagination } from "@/components/products/CatalogPagination";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { EmptyState } from "@/components/ui/EmptyState";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { CATEGORY_VALUES, PRODUCT_CONDITIONS } from "@/lib/config/categories";
import { getCatalogProducts } from "@/lib/queries/products";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";
import type {
  ProductCategory,
  ProductCondition,
  ProductSortOption,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Shop Musical Instruments & Pro Audio",
  description: `Browse acoustic and electric guitars, drum sets, keyboards, digital pianos, microphones, studio equipment, and PA systems at ${BUSINESS_CONFIG.name} in Lagos, Nigeria.`,
};

export const dynamic = "force-dynamic";

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getStringParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string {
  const val = params[key];
  return typeof val === "string" ? val : "";
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const resolvedParams = await searchParams;

  const rawCategory = getStringParam(resolvedParams, "category");
  const category = CATEGORY_VALUES.includes(rawCategory as ProductCategory)
    ? (rawCategory as ProductCategory)
    : "";

  const rawCondition = getStringParam(resolvedParams, "condition");
  const condition = PRODUCT_CONDITIONS.includes(
    rawCondition as ProductCondition
  )
    ? (rawCondition as ProductCondition)
    : "";

  const rawAvailability = getStringParam(resolvedParams, "availability");
  const availability =
    rawAvailability === "in_stock" || rawAvailability === "out_of_stock"
      ? rawAvailability
      : "all";

  const rawSort = getStringParam(resolvedParams, "sort");
  const validSorts: ProductSortOption[] = [
    "featured",
    "newest",
    "price_asc",
    "price_desc",
    "alpha",
  ];
  const sort = validSorts.includes(rawSort as ProductSortOption)
    ? (rawSort as ProductSortOption)
    : "featured";

  const rawMinPrice = Number(getStringParam(resolvedParams, "minPrice"));
  const rawMaxPrice = Number(getStringParam(resolvedParams, "maxPrice"));
  const minPrice =
    getStringParam(resolvedParams, "minPrice") &&
    Number.isFinite(rawMinPrice) &&
    rawMinPrice >= 0
      ? rawMinPrice
      : undefined;
  const maxPrice =
    getStringParam(resolvedParams, "maxPrice") &&
    Number.isFinite(rawMaxPrice) &&
    rawMaxPrice >= 0
      ? rawMaxPrice
      : undefined;

  const rawPage = Number(getStringParam(resolvedParams, "page"));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const query = getStringParam(resolvedParams, "q");
  const brand = getStringParam(resolvedParams, "brand");

  const result = await getCatalogProducts({
    query,
    category,
    brand,
    condition,
    availability,
    minPrice,
    maxPrice,
    sort,
    page,
    pageSize: 12,
  });

  const whatsappHref = buildGeneralWhatsAppUrl(
    `Hello ${BUSINESS_CONFIG.name}, I am looking for a specific musical instrument in your catalog.`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Page Heading */}
      <div className="border-b border-[#E5E0D8] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
          Instrument Catalog
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-manrope)] text-3xl font-bold text-[#161513] sm:text-4xl">
          {category ? category : "All Musical Instruments & Audio Gear"}
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#66625C] sm:text-base">
          Explore available instruments, compare specifications and condition,
          and confirm availability directly on WhatsApp.
        </p>
      </div>

      {/* Main Catalog Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-sm border border-[#E5E0D8] bg-white" />
            }
          >
            <ProductFilters
              availableBrands={result.availableBrands}
              totalCount={result.totalCount}
            />
          </Suspense>
        </aside>

        <div className="lg:col-span-9">
          {result.error ? (
            <EmptyState
              icon={AlertCircle}
              title="Unable to Load Catalog"
              description={result.error}
              actionLabel="Contact Us on WhatsApp"
              actionHref={whatsappHref}
            />
          ) : !result.configured ? (
            <EmptyState
              icon={AlertCircle}
              title="Database Connection Pending"
              description="Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to connect this catalog to your live Supabase inventory."
              actionLabel="Inquire via WhatsApp"
              actionHref={whatsappHref}
            />
          ) : result.products.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No Matching Instruments Found"
              description="No products match your current search or filter criteria. Try adjusting your filters or contact us on WhatsApp to ask about specific models."
              actionLabel="Reset All Filters"
              actionHref="/shop"
              secondaryLabel="Ask on WhatsApp"
              secondaryHref={whatsappHref}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <CatalogPagination
                currentPage={result.page}
                totalPages={result.totalPages}
                searchParams={resolvedParams}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
