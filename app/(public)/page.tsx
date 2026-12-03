import Link from "next/link";
import { ArrowRight, Music } from "lucide-react";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { CTASection } from "@/components/home/CTASection";
import { Hero } from "@/components/home/Hero";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { ProductCard } from "@/components/products/ProductCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { getFeaturedProducts, getNewArrivals } from "@/lib/queries/products";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";

export const revalidate = 60;

export default async function HomePage() {
  const [featuredRes, arrivalsRes] = await Promise.all([
    getFeaturedProducts(4),
    getNewArrivals(4),
  ]);

  const featuredProducts = featuredRes.products;
  const newArrivals = arrivalsRes.products;
  const whatsappGeneral = buildGeneralWhatsAppUrl();

  return (
    <>
      <Hero />

      <CategoryGrid />

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
              Curated Selection
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
              Featured Instruments
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#161513] transition-colors hover:text-[#997447]"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {featuredRes.error ? (
            <EmptyState
              icon={Music}
              title="Catalog Temporarily Unavailable"
              description={featuredRes.error}
              actionLabel="Enquire via WhatsApp"
              actionHref={whatsappGeneral}
            />
          ) : featuredProducts.length === 0 ? (
            <EmptyState
              icon={Music}
              title="Featured Instruments Coming Soon"
              description={
                featuredRes.configured
                  ? "No instruments are currently marked as featured. Browse the full catalog or message us on WhatsApp for available stock."
                  : "Connect your Supabase database to display live featured instruments. You can also enquire directly with our store team via WhatsApp."
              }
              actionLabel="Browse Shop"
              actionHref="/shop"
              secondaryLabel="Message on WhatsApp"
              secondaryHref={whatsappGeneral}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E5E0D8] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
              Fresh Inventory
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#161513] transition-colors hover:text-[#997447]"
          >
            <span>View All New Arrivals</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {arrivalsRes.error ? (
            <EmptyState
              icon={Music}
              title="Unable to Load New Arrivals"
              description={arrivalsRes.error}
              actionLabel="Enquire via WhatsApp"
              actionHref={whatsappGeneral}
            />
          ) : newArrivals.length === 0 ? (
            <EmptyState
              icon={Music}
              title="Inventory Catalog Ready"
              description={
                arrivalsRes.configured
                  ? "New arrivals will appear here as soon as instruments are added to the catalog."
                  : "Once Supabase is configured and products are added through the owner portal, recent additions will appear here automatically."
              }
              actionLabel="Contact Store on WhatsApp"
              actionHref={whatsappGeneral}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <WhyChooseUs />

      <CTASection />
    </>
  );
}
