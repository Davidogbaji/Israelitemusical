import type { Metadata } from "next";
import {
  Clock,
  ExternalLink,
  HelpCircle,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Shield,
  Truck,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { getStoreSettings } from "@/lib/queries/settings";
import { buildGeneralWhatsAppUrl } from "@/lib/utils/whatsapp";

export const metadata: Metadata = {
  title: "About & Contact",
  description: `Learn about ${BUSINESS_CONFIG.name} in ${BUSINESS_CONFIG.location.full}. Contact us directly via phone or WhatsApp.`,
};

export const revalidate = 60;

export default async function AboutPage() {
  const settings = await getStoreSettings();

  const audienceGroups = [
    "Churches and religious organizations",
    "Musicians and instrumentalists",
    "Music producers and recording studios",
    "Schools and music academies",
    "Event planners and entertainment companies",
    "DJs and sound engineers",
    "Individuals and organizations across Nigeria",
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Intro Section */}
      <div className="max-w-3xl border-b border-[#E5E0D8] pb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
          Company Profile
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-manrope)] text-3xl font-bold text-[#161513] sm:text-4xl">
          {BUSINESS_CONFIG.name}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#423F3B] sm:text-lg">
          {BUSINESS_CONFIG.name} is a musical instrument and professional audio
          equipment retailer based at {BUSINESS_CONFIG.location.full}.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#66625C] sm:text-base">
          We supply acoustic guitars, electric and bass guitars, complete drum
          sets and components, keyboards and digital pianos, studio recording
          equipment, PA systems, microphones, and essential accessories to
          customers across Nigeria.
        </p>
      </div>

      {/* Who We Serve & Location / Direct Contact */}
      <div
        id="contact"
        className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left: Who We Serve & Location */}
        <div className="space-y-8 lg:col-span-6">
          <div className="rounded-sm border border-[#E5E0D8] bg-white p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#997447]" />
              <div>
                <h2 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
                  Business Location
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#423F3B]">
                  {BUSINESS_CONFIG.location.full}
                </p>
                {settings.google_maps_url ? (
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#161513] transition-colors hover:border-[#997447]"
                  >
                    <span>Open Location in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <p className="mt-2 text-xs text-[#66625C]">
                    Contact us on WhatsApp or by phone for exact shop directions
                    within Alaba International Market.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-sm border border-[#E5E0D8] bg-white p-6 sm:p-8">
            <h2 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
              Customers We Serve
            </h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-[#423F3B] sm:grid-cols-2">
              {audienceGroups.map((group) => (
                <li key={group} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#997447]" />
                  <span>{group}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Official Contact Lines */}
        <div className="lg:col-span-6">
          <div className="rounded-sm border border-[#E5E0D8] bg-[#161513] p-6 text-white sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C59B67]">
              Official Contact Lines
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-white">
              Speak With Us Directly
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C9C3BA]">
              Call or message either of our official business numbers below to
              confirm instrument availability, pricing, and delivery options.
            </p>

            <div className="mt-6 space-y-4">
              {/* Primary Line */}
              <div className="rounded-sm border border-[#2E2B27] bg-[#1E1C1A] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#9A958D]">
                  Primary Phone &amp; WhatsApp
                </p>
                <p className="mt-1 font-[family-name:var(--font-manrope)] text-xl font-bold text-white">
                  {BUSINESS_CONFIG.contact.primary.display}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={BUSINESS_CONFIG.contact.primary.telHref}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#443F38] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#997447]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={buildGeneralWhatsAppUrl(undefined, "primary")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#997447] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#7D5D36]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Line 1</span>
                  </a>
                </div>
              </div>

              {/* Secondary Line */}
              <div className="rounded-sm border border-[#2E2B27] bg-[#1E1C1A] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#9A958D]">
                  Secondary Phone &amp; WhatsApp
                </p>
                <p className="mt-1 font-[family-name:var(--font-manrope)] text-xl font-bold text-white">
                  {BUSINESS_CONFIG.contact.secondary.display}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={BUSINESS_CONFIG.contact.secondary.telHref}
                    className="inline-flex items-center gap-2 rounded-sm border border-[#443F38] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#997447]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={buildGeneralWhatsAppUrl(undefined, "secondary")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#997447] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#7D5D36]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Line 2</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Store Information Sections */}
      <section className="mt-14 border-t border-[#E5E0D8] pt-12">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#997447]">
            Store Information
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-manrope)] text-2xl font-bold text-[#161513]">
            Policies &amp; Enquiries
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#161513]">
              <Clock className="h-4 w-4 text-[#997447]" />
              <h3 className="font-[family-name:var(--font-manrope)] text-base font-semibold">
                Business Hours
              </h3>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#66625C]">
              {settings.business_hours}
            </p>
          </div>

          <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#161513]">
              <Truck className="h-4 w-4 text-[#997447]" />
              <h3 className="font-[family-name:var(--font-manrope)] text-base font-semibold">
                Delivery Information
              </h3>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#66625C]">
              {settings.delivery_info}
            </p>
          </div>

          <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#161513]">
              <Shield className="h-4 w-4 text-[#997447]" />
              <h3 className="font-[family-name:var(--font-manrope)] text-base font-semibold">
                Warranty Policy
              </h3>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#66625C]">
              {settings.warranty_policy}
            </p>
          </div>

          <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
            <div className="flex items-center gap-2.5 text-[#161513]">
              <RefreshCw className="h-4 w-4 text-[#997447]" />
              <h3 className="font-[family-name:var(--font-manrope)] text-base font-semibold">
                Returns &amp; Exchange Policy
              </h3>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#66625C]">
              {settings.returns_policy}
            </p>
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="mt-10 rounded-sm border border-[#E5E0D8] bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#997447]" />
            <h3 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
              Frequently Asked Questions
            </h3>
          </div>

          {settings.faqs.length === 0 ? (
            <p className="mt-4 text-sm text-[#66625C]">
              Contact us directly via WhatsApp or phone for answers to specific
              product, pricing, or nationwide delivery questions.
            </p>
          ) : (
            <dl className="mt-6 divide-y divide-[#EFECE6]">
              {settings.faqs.map((faq, index) => (
                <div key={`${faq.question}-${index}`} className="py-4 first:pt-0 last:pb-0">
                  <dt className="text-sm font-semibold text-[#161513]">
                    {faq.question}
                  </dt>
                  <dd className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#66625C]">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
    </div>
  );
}
