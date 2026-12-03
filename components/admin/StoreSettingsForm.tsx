"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, Plus, Save, Trash2 } from "lucide-react";
import { updateStoreSettingsAction } from "@/actions/settings";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import type { FAQItem, StoreSettings } from "@/types/database";

interface StoreSettingsFormProps {
  initialSettings: StoreSettings;
}

export function StoreSettingsForm({ initialSettings }: StoreSettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [businessHours, setBusinessHours] = useState(
    initialSettings.business_hours
  );
  const [deliveryInfo, setDeliveryInfo] = useState(
    initialSettings.delivery_info
  );
  const [warrantyPolicy, setWarrantyPolicy] = useState(
    initialSettings.warranty_policy
  );
  const [returnsPolicy, setReturnsPolicy] = useState(
    initialSettings.returns_policy
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialSettings.google_maps_url
  );
  const [faqs, setFaqs] = useState<FAQItem[]>(initialSettings.faqs);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddFaq = () => {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  };

  const handleFaqChange = (
    index: number,
    field: "question" | "answer",
    value: string
  ) => {
    setFaqs((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
  };

  const handleRemoveFaq = (index: number) => {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const cleanedFaqs = faqs.filter(
      (f) => f.question.trim() !== "" && f.answer.trim() !== ""
    );

    startTransition(async () => {
      const res = await updateStoreSettingsAction({
        business_hours: businessHours,
        delivery_info: deliveryInfo,
        warranty_policy: warrantyPolicy,
        returns_policy: returnsPolicy,
        google_maps_url: googleMapsUrl,
        faqs: cleanedFaqs,
      });

      if (!res.success) {
        setError(res.error ?? "Failed to update settings.");
        return;
      }

      setStatusMessage("Store information updated successfully.");
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Locked Official Contact Details Notice */}
      <div className="rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] p-5">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#997447]" />
          <div>
            <h2 className="text-sm font-semibold text-[#161513]">
              Protected Official WhatsApp &amp; Phone Numbers
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#66625C]">
              For security, official business WhatsApp numbers are locked in
              server environment configuration and cannot be modified from the
              admin dashboard:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-semibold text-[#161513]">
              <span className="rounded-sm border border-[#D8D2C8] bg-white px-2.5 py-1">
                Primary: {BUSINESS_CONFIG.contact.primary.display}
              </span>
              <span className="rounded-sm border border-[#D8D2C8] bg-white px-2.5 py-1">
                Secondary: {BUSINESS_CONFIG.contact.secondary.display}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Store Settings Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-sm border border-[#E5E0D8] bg-white p-6"
      >
        <div className="border-b border-[#EFECE6] pb-4">
          <h2 className="font-[family-name:var(--font-manrope)] text-lg font-bold text-[#161513]">
            Public Store Information &amp; Policies
          </h2>
          <p className="mt-1 text-sm text-[#66625C]">
            Displayed on the About &amp; Contact page. Leave default text
            (&ldquo;Contact us for details&rdquo;) until ready to publish.
          </p>
        </div>

        {error && (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {statusMessage}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="business-hours"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Business Hours
            </label>
            <textarea
              id="business-hours"
              rows={3}
              value={businessHours}
              onChange={(e) => setBusinessHours(e.target.value)}
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="delivery-info"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Delivery Information
            </label>
            <textarea
              id="delivery-info"
              rows={3}
              value={deliveryInfo}
              onChange={(e) => setDeliveryInfo(e.target.value)}
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="warranty-policy"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Warranty Policy
            </label>
            <textarea
              id="warranty-policy"
              rows={3}
              value={warrantyPolicy}
              onChange={(e) => setWarrantyPolicy(e.target.value)}
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="returns-policy"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Returns &amp; Exchange Policy
            </label>
            <textarea
              id="returns-policy"
              rows={3}
              value={returnsPolicy}
              onChange={(e) => setReturnsPolicy(e.target.value)}
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="google-maps-url"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Google Maps Link (Optional)
            </label>
            <input
              id="google-maps-url"
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/?q=..."
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* FAQs */}
        <div className="border-t border-[#EFECE6] pt-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#161513]">
              Frequently Asked Questions
            </h3>
            <button
              type="button"
              onClick={handleAddFaq}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#161513] hover:border-[#997447]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add FAQ</span>
            </button>
          </div>

          {faqs.length > 0 && (
            <div className="mt-4 space-y-4">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="space-y-2 rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        handleFaqChange(index, "question", e.target.value)
                      }
                      placeholder="Question"
                      className="flex-1 rounded-sm border border-[#D8D2C8] bg-white px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(index)}
                      aria-label="Remove FAQ"
                      className="p-1.5 text-[#66625C] hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      handleFaqChange(index, "answer", e.target.value)
                    }
                    placeholder="Answer"
                    className="w-full rounded-sm border border-[#D8D2C8] bg-white px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-sm bg-[#997447] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{isPending ? "Saving..." : "Save Store Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
