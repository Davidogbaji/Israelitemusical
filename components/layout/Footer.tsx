import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#2E2B27] bg-[#161513] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm border border-[#3B3732] bg-[#24221F] text-xs font-bold tracking-wider text-[#FAF8F5]">
                IMV
              </span>
              <span className="font-[family-name:var(--font-manrope)] text-sm font-bold tracking-[0.06em] text-white">
                {BUSINESS_CONFIG.name}
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#B7B2AA]">
              Musical instruments, professional studio gear, PA systems, and
              essential accessories for churches, musicians, studios, and
              institutions across Nigeria.
            </p>
            <div className="mt-5 flex items-start gap-2.5 text-sm text-[#D4CFC7]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#997447]" />
              <span>{BUSINESS_CONFIG.location.full}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#997447]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D4CFC7]">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="transition-colors hover:text-white"
                >
                  Shop Catalog
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?sort=newest"
                  className="transition-colors hover:text-white"
                >
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/about#contact"
                  className="transition-colors hover:text-white"
                >
                  Contact &amp; Store Info
                </Link>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#997447]">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D4CFC7]">
              {PRODUCT_CATEGORIES.map((category) => (
                <li key={category.value}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.value)}`}
                    className="transition-colors hover:text-white"
                  >
                    {category.homepageTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact & WhatsApp */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#997447]">
              Direct Enquiries
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="rounded-sm border border-[#2D2A26] bg-[#1E1C1A] p-3.5">
                <p className="text-xs uppercase tracking-wider text-[#9A958D]">
                  Line 1
                </p>
                <a
                  href={BUSINESS_CONFIG.contact.primary.telHref}
                  className="mt-1 flex items-center gap-2 font-medium text-white hover:text-[#C59B67]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#997447]" />
                  <span>{BUSINESS_CONFIG.contact.primary.display}</span>
                </a>
                <a
                  href={buildGeneralWhatsAppUrl(undefined, "primary")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#C59B67] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>

              <div className="rounded-sm border border-[#2D2A26] bg-[#1E1C1A] p-3.5">
                <p className="text-xs uppercase tracking-wider text-[#9A958D]">
                  Line 2
                </p>
                <a
                  href={BUSINESS_CONFIG.contact.secondary.telHref}
                  className="mt-1 flex items-center gap-2 font-medium text-white hover:text-[#C59B67]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#997447]" />
                  <span>{BUSINESS_CONFIG.contact.secondary.display}</span>
                </a>
                <a
                  href={buildGeneralWhatsAppUrl(undefined, "secondary")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#C59B67] hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#2E2B27] pt-8 text-xs text-[#9A958D] sm:flex-row sm:items-center">
          <p>
            &copy; {year} {BUSINESS_CONFIG.name}. All rights reserved.
          </p>
          <p>
            Prices in Nigerian Naira (₦). Orders confirmed directly via
            WhatsApp.
          </p>
        </div>
      </div>
    </footer>
  );
}
