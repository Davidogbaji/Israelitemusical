import { z } from "zod";
import {
  CATEGORY_VALUES,
  IMAGE_CONSTRAINTS,
  PRODUCT_CONDITIONS,
} from "@/lib/config/categories";

export const productCategorySchema = z.enum(
  CATEGORY_VALUES as [
    "Guitars",
    "Drum Sets",
    "Keyboards",
    "Studio/PA",
    "Microphones",
    "Accessories",
  ]
);

export const productConditionSchema = z.enum(
  PRODUCT_CONDITIONS as ["Brand New", "UK-Used"]
);

export const productSlugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(200, "Slug must be at most 200 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and hyphens."
  );

export const productImageUrlSchema = z
  .string()
  .trim()
  .min(1, "Product image is required.")
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("/images/"),
    "Image URL must be a valid HTTPS URL or local asset path."
  );

export const productSpecsSchema = z
  .record(
    z.string().trim().min(1, "Specification label cannot be empty.").max(80),
    z.string().trim().min(1, "Specification value cannot be empty.").max(300)
  )
  .refine(
    (obj) => Object.keys(obj).length <= 30,
    "Maximum of 30 technical specifications allowed."
  );

export const productInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(180, "Product name must be at most 180 characters."),
  slug: productSlugSchema,
  category: productCategorySchema,
  brand: z
    .string()
    .trim()
    .min(1, "Brand is required.")
    .max(100, "Brand must be at most 100 characters."),
  condition: productConditionSchema,
  price: z.coerce
    .number()
    .finite("Price must be a valid number.")
    .min(0, "Price cannot be negative.")
    .max(1000000000, "Price exceeds maximum allowed value."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(5000, "Description must be at most 5,000 characters."),
  specs: productSpecsSchema.default({}),
  main_image: productImageUrlSchema,
  additional_images: z
    .array(productImageUrlSchema)
    .max(
      IMAGE_CONSTRAINTS.maxAdditionalImages,
      `Maximum of ${IMAGE_CONSTRAINTS.maxAdditionalImages} additional images allowed.`
    )
    .default([]),
  in_stock: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const quickPriceSchema = z.object({
  id: z.string().uuid("Invalid product ID."),
  price: z.coerce
    .number()
    .finite("Price must be a valid number.")
    .min(0, "Price cannot be negative.")
    .max(1000000000, "Price exceeds maximum allowed value."),
});

export const imageUploadMetaSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.enum(
    IMAGE_CONSTRAINTS.allowedMimeTypes as unknown as [
      "image/jpeg",
      "image/png",
      "image/webp",
    ],
    {
      message: "Only JPEG, PNG, and WebP images are permitted.",
    }
  ),
  fileSize: z
    .number()
    .int()
    .positive("File cannot be empty.")
    .max(
      IMAGE_CONSTRAINTS.maxSizeBytes,
      `Image file size must not exceed ${IMAGE_CONSTRAINTS.maxSizeMb}MB.`
    ),
});

export type ProductInput = z.infer<typeof productInputSchema>;
