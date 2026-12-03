"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, MessageCircle, X } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { PRODUCT_CATEGORIES } from "@/lib/config/categories";
import { cn } from "@/lib/utils/cn";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);

  const whatsappHref = buildGeneralWhatsAppUrl();

  const navLinkClass = (href: string) =>
    cn(
      "text-sm font-medium transition-colors duration-150",
      pathname === href
        ? "text-[#997447]"
        : "text-[#161513] hover:text-[#997447]"
    );

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E0D8] bg-white/95 backdrop-blur-sm">
      {/* Subtle top location & contact bar */}
      <div className="hidden border-b border-[#E5E0D8] bg-[#161513] text-[#FAF8F5] lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-xs text-[#D4CFC7]">
          <span>{BUSINESS_CONFIG.location.full}</span>
          <div className="flex items-center gap-5">
            <a
              href={BUSINESS_CONFIG.contact.primary.telHref}
              className="transition-colors hover:text-white"
            >
              {BUSINESS_CONFIG.contact.primary.display}
            </a>
            <span className="text-[#4F4B45]">|</span>
            <a
              href={BUSINESS_CONFIG.contact.secondary.telHref}
              className="transition-colors hover:text-white"
            >
              {BUSINESS_CONFIG.contact.secondary.display}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-18">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-3 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#161513] text-xs font-bold tracking-wider text-[#FAF8F5]">
            IMV
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-manrope)] text-sm font-bold tracking-[0.06em] text-[#161513] sm:text-base">
              {BUSINESS_CONFIG.name}
            </span>
            <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-[#66625C] sm:block">
              Musical Instruments &amp; Pro Audio
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/shop" className={navLinkClass("/shop")}>
            Shop
          </Link>

          {/* Categories Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#161513] transition-colors hover:text-[#997447]"
            >
              <span>Categories</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  categoriesOpen && "rotate-180"
                )}
              />
            </button>

            {categoriesOpen && (
              <div className="absolute left-0 top-full w-64 pt-2">
                <div className="rounded-sm border border-[#E5E0D8] bg-white py-2 shadow-lg">
                  {PRODUCT_CATEGORIES.map((category) => (
                    <Link
                      key={category.value}
                      href={`/shop?category=${encodeURIComponent(category.value)}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="block px-4 py-2.5 text-sm text-[#161513] transition-colors hover:bg-[#FAF8F5] hover:text-[#997447]"
                    >
                      <span className="font-medium">{category.homepageTitle}</span>
                    </Link>
                  ))}
                  <div className="mt-1 border-t border-[#E5E0D8] pt-1">
                    <Link
                      href="/shop"
                      onClick={() => setCategoriesOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#997447] hover:bg-[#FAF8F5]"
                    >
                      View All Instruments
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link href="/about" className={navLinkClass("/about")}>
            About Us
          </Link>
          <Link
            href="/about#contact"
            className="text-sm font-medium text-[#161513] transition-colors hover:text-[#997447]"
          >
            Contact
          </Link>
        </nav>

        {/* Desktop WhatsApp CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-sm bg-[#161513] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#997447] sm:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#E5E0D8] text-[#161513] md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E0D8] bg-white px-4 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Primary">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#161513] hover:bg-[#FAF8F5]"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#161513] hover:bg-[#FAF8F5]"
            >
              Shop All Instruments
            </Link>

            <div>
              <button
                type="button"
                onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-sm px-3 py-2.5 text-sm font-medium text-[#161513] hover:bg-[#FAF8F5]"
              >
                <span>Categories</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    mobileCategoriesOpen && "rotate-180"
                  )}
                />
              </button>
              {mobileCategoriesOpen && (
                <div className="ml-3 mt-1 space-y-1 border-l border-[#E5E0D8] pl-3">
                  {PRODUCT_CATEGORIES.map((category) => (
                    <Link
                      key={category.value}
                      href={`/shop?category=${encodeURIComponent(category.value)}`}
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-sm px-3 py-2 text-sm text-[#66625C] hover:bg-[#FAF8F5] hover:text-[#161513]"
                    >
                      {category.homepageTitle}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#161513] hover:bg-[#FAF8F5]"
            >
              About Us
            </Link>
            <Link
              href="/about#contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-sm px-3 py-2.5 text-sm font-medium text-[#161513] hover:bg-[#FAF8F5]"
            >
              Contact
            </Link>

            <div className="pt-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#997447] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
