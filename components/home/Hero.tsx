import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[#E5E0D8] bg-[#161513] text-[#FAF8F5]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:py-20">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-sm border border-[#34302B] bg-[#211F1C] px-3 py-1.5 text-xs font-medium tracking-wide text-[#D4CFC7]">
            <MapPin className="h-3.5 w-3.5 text-[#997447]" />
            <span>{BUSINESS_CONFIG.location.short}</span>
          </div>

          <h1 className="mt-6 font-[family-name:var(--font-manrope)] text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
            Find Your Sound. Equip Your Passion.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#C9C3BA] sm:text-lg">
            Discover quality musical instruments, professional audio equipment,
            and essential accessories at Isrealites Musical Ventures.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#997447] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36]"
            >
              <span>Explore Our Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/about#contact"
              className="inline-flex items-center justify-center rounded-sm border border-[#443F38] bg-transparent px-6 py-3.5 text-sm font-medium text-[#FAF8F5] transition-colors hover:border-[#997447] hover:bg-[#24221F]"
            >
              Contact Us
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#2C2925] pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#997447]">
                Instruments
              </p>
              <p className="mt-1 text-sm text-[#D4CFC7]">
                Guitars, Drums &amp; Keyboards
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#997447]">
                Pro Audio
              </p>
              <p className="mt-1 text-sm text-[#D4CFC7]">
                Studio Gear &amp; PA Systems
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#997447]">
                Direct Ordering
              </p>
              <p className="mt-1 text-sm text-[#D4CFC7]">
                Confirm Live via WhatsApp
              </p>
            </div>
          </div>
        </div>

        {/* Right Showcase Photograph */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden rounded-sm border border-[#35302A] bg-[#1F1D1A] p-1.5 shadow-2xl">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Image
                src="/images/hero-instruments.jpg"
                alt="Grand piano and professional musical instruments at ISREALITES MUSICAL VENTURES"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161513]/45 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
