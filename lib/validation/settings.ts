import { z } from "zod";

export const faqItemSchema = z.object({
  question: z
    .string()
    .trim()
    .min(3, "FAQ question must be at least 3 characters.")
    .max(240, "FAQ question must be at most 240 characters."),
  answer: z
    .string()
    .trim()
    .min(3, "FAQ answer must be at least 3 characters.")
    .max(2000, "FAQ answer must be at most 2,000 characters."),
});

export const storeSettingsSchema = z.object({
  business_hours: z
    .string()
    .trim()
    .min(2, "Please provide business hours or 'Contact us for details'.")
    .max(1000),
  delivery_info: z
    .string()
    .trim()
    .min(2, "Please provide delivery details or 'Contact us for details'.")
    .max(2000),
  warranty_policy: z
    .string()
    .trim()
    .min(2, "Please provide warranty policy or 'Contact us for details'.")
    .max(2000),
  returns_policy: z
    .string()
    .trim()
    .min(2, "Please provide returns policy or 'Contact us for details'.")
    .max(2000),
  google_maps_url: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("https://maps.google.com") ||
        val.startsWith("https://www.google.com/maps") ||
        val.startsWith("https://maps.app.goo.gl"),
      "Google Maps URL must be empty or a valid Google Maps HTTPS link."
    ),
  faqs: z.array(faqItemSchema).max(20, "Maximum of 20 FAQs allowed.").default([]),
});

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;
