import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";

export function CTASection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <div className="overflow-hidden rounded-sm border border-[#2E2B27] bg-[#161513] px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between lg:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B67]">
            Direct Consultation &amp; Orders
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-white sm:text-3xl">
            Ready to Upgrade Your Sound?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#C9C3BA] sm:text-base">
            Explore our catalog or reach out directly on WhatsApp to confirm
            stock availability and discuss the right equipment for your stage,
            church, studio, or school.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3.5 lg:mt-0 lg:shrink-0">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#443F38] bg-[#24221F] px-5 py-3 text-sm font-medium text-white transition-colors hover:border-[#997447]"
          >
            <span>Explore Collection</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={buildGeneralWhatsAppUrl(
              `Hello ${BUSINESS_CONFIG.name}, I would like assistance choosing musical equipment.`,
              "primary"
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#997447] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Order / Inquire on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
