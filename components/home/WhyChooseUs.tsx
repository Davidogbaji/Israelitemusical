import {
  CheckCircle2,
  MapPin,
  MessageSquare,
  Music2,
  Truck,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";

const TRUST_POINTS = [
  {
    icon: Music2,
    title: "Wide Instrument & Audio Selection",
    description:
      "Acoustic, electric, and bass guitars, full drum kits, digital pianos, studio gear, PA systems, microphones, and stage accessories.",
  },
  {
    icon: CheckCircle2,
    title: "Transparent Product Details",
    description:
      "Clear condition labeling (Brand New or UK-Used), real pricing in Nigerian Naira (₦), and accurate specifications provided per item.",
  },
  {
    icon: MessageSquare,
    title: "Direct WhatsApp Communication",
    description:
      "Speak directly with our team to confirm current stock availability, ask technical questions, and arrange your order without intermediaries.",
  },
  {
    icon: MapPin,
    title: "Established Lagos Storefront",
    description: `Located in ${BUSINESS_CONFIG.location.full}, serving churches, studios, schools, event engineers, and musicians.`,
  },
  {
    icon: Truck,
    title: "Nationwide Customer Enquiries",
    description:
      "Welcoming individual and institutional enquiries across Lagos and throughout Nigeria with direct coordination.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="border-y border-[#E5E0D8] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
            Why Choose Us
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513] sm:text-3xl">
            A Dependable Partner for Musicians, Churches &amp; Studios
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#66625C] sm:text-base">
            We focus on clear product information, dependable equipment, and
            straightforward customer service.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TRUST_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <div
                key={point.title}
                className="rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#E5E0D8] bg-white text-[#997447]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-manrope)] text-base font-semibold text-[#161513]">
                  {point.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#66625C]">
                  {point.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
