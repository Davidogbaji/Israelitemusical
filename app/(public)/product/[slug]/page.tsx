import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, MapPin, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductSpecifications } from "@/components/products/ProductSpecifications";
import { ProductWhatsAppActions } from "@/components/whatsapp/WhatsAppButton";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { getProductBySlug } from "@/lib/queries/products";
import { cn } from "@/lib/utils/cn";
import { formatNaira } from "@/lib/utils/format";

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const title = `${product.brand} ${product.name} (${product.condition})`;
  const description = `${product.brand} ${product.name} — ${product.condition}, ${formatNaira(product.price)}. ${product.description.slice(0, 140)}`;
  const productUrl = `${BUSINESS_CONFIG.siteUrl}/product/${product.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      type: "website",
      url: productUrl,
      title: `${title} | ${BUSINESS_CONFIG.name}`,
      description,
      images: product.main_image ? [{ url: product.main_image }] : undefined,
    },
  };
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const { product, relatedProducts } = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const productUrl = `${BUSINESS_CONFIG.siteUrl}/product/${product.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    category: product.category,
    description: product.description,
    image: [product.main_image, ...product.additional_images].filter(Boolean),
    itemCondition:
      product.condition === "Brand New"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "NGN",
      price: product.price,
      availability: product.in_stock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: BUSINESS_CONFIG.name,
      },
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-[#66625C]"
      >
        <Link href="/" className="hover:text-[#161513]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#161513]">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[#161513]"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#161513]">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery
            productName={product.name}
            brand={product.brand}
            mainImage={product.main_image}
            additionalImages={product.additional_images}
          />
        </div>

        {/* Right: Product Info & WhatsApp Ordering */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-sm bg-[#161513] px-2.5 py-1 text-xs font-medium text-white">
              {product.condition}
            </span>
            <span className="rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs font-medium text-[#66625C]">
              {product.category}
            </span>
            <span
              className={cn(
                "rounded-sm px-2.5 py-1 text-xs font-medium",
                product.in_stock
                  ? "border border-[#E4D5BF] bg-[#F5EFE6] text-[#7D5D36]"
                  : "border border-[#DDD7CD] bg-[#F2EFE9] text-[#66625C]"
              )}
            >
              {product.in_stock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
            {product.brand}
          </p>

          <h1 className="mt-1.5 font-[family-name:var(--font-manrope)] text-2xl font-bold leading-tight text-[#161513] sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-5 border-y border-[#E5E0D8] py-5">
            <p className="text-xs uppercase tracking-wider text-[#66625C]">
              Price
            </p>
            <p className="mt-1 font-[family-name:var(--font-manrope)] text-3xl font-bold text-[#161513]">
              {formatNaira(product.price)}
            </p>
          </div>

          {/* Description */}
          <div className="mt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]">
              Description
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#423F3B] sm:text-base">
              {product.description}
            </p>
          </div>

          {/* WhatsApp Order Box */}
          <div className="mt-8 rounded-sm border border-[#E5E0D8] bg-white p-5 sm:p-6">
            <ProductWhatsAppActions
              productName={product.name}
              brand={product.brand}
              price={product.price}
              productSlug={product.slug}
              inStock={product.in_stock}
            />

            <div className="mt-5 space-y-2 border-t border-[#EFECE6] pt-4 text-xs text-[#66625C]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#997447]" />
                <span>
                  Availability and payment details are confirmed directly with
                  our sales team before dispatch.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#997447]" />
                <span>{BUSINESS_CONFIG.location.full}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Specifications */}
      <section className="mt-14 border-t border-[#E5E0D8] pt-10">
        <h2 className="font-[family-name:var(--font-manrope)] text-xl font-bold text-[#161513] sm:text-2xl">
          Technical Specifications
        </h2>
        <div className="mt-5">
          <ProductSpecifications specs={product.specs} />
        </div>
      </section>

      {/* Related Instruments */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#E5E0D8] pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
                More in {product.category}
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-manrope)] text-xl font-bold text-[#161513] sm:text-2xl">
                Related Instruments
              </h2>
            </div>
            <Link
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-sm font-medium text-[#161513] hover:text-[#997447]"
            >
              View All
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
