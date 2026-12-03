"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  createProductAction,
  updateProductAction,
  uploadProductImageAction,
} from "@/actions/products";
import {
  IMAGE_CONSTRAINTS,
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
} from "@/lib/config/categories";
import { generateSlug } from "@/lib/utils/format";
import type {
  Product,
  ProductCategory,
  ProductCondition,
} from "@/types/database";

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: Product;
}

interface SpecRow {
  key: string;
  value: string;
}

function getDefaultSpecRows(category: ProductCategory): SpecRow[] {
  const found = PRODUCT_CATEGORIES.find((c) => c.value === category);
  if (!found) return [{ key: "", value: "" }];
  return found.specSuggestions.map((label) => ({ key: label, value: "" }));
}

function specsRecordToRows(specs: Record<string, string>): SpecRow[] {
  const entries = Object.entries(specs);
  if (entries.length === 0) return [{ key: "", value: "" }];
  return entries.map(([key, value]) => ({ key, value }));
}

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugLocked, setSlugLocked] = useState(mode === "edit");
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category ?? "Guitars"
  );
  const [brand, setBrand] = useState(initialProduct?.brand ?? "");
  const [condition, setCondition] = useState<ProductCondition>(
    initialProduct?.condition ?? "Brand New"
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [inStock, setInStock] = useState(initialProduct?.in_stock ?? true);
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.is_featured ?? false
  );
  const [description, setDescription] = useState(
    initialProduct?.description ?? ""
  );

  const [specRows, setSpecRows] = useState<SpecRow[]>(() =>
    initialProduct
      ? specsRecordToRows(initialProduct.specs)
      : getDefaultSpecRows("Guitars")
  );

  const [mainImage, setMainImage] = useState(initialProduct?.main_image ?? "");
  const [additionalImages, setAdditionalImages] = useState<string[]>(
    initialProduct?.additional_images ?? []
  );

  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingExtra, setUploadingExtra] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugLocked) {
      setSlug(generateSlug(value));
    }
  };

  const handleCategoryChange = (nextCategory: ProductCategory) => {
    setCategory(nextCategory);
    if (mode === "create") {
      const hasEnteredValues = specRows.some((row) => row.value.trim() !== "");
      if (!hasEnteredValues) {
        setSpecRows(getDefaultSpecRows(nextCategory));
      }
    }
  };

  const validateAndUploadFile = async (file: File): Promise<string | null> => {
    if (
      !IMAGE_CONSTRAINTS.allowedMimeTypes.includes(
        file.type as (typeof IMAGE_CONSTRAINTS.allowedMimeTypes)[number]
      )
    ) {
      setError("Invalid file format. Only JPEG, PNG, and WebP images are allowed.");
      return null;
    }

    if (file.size > IMAGE_CONSTRAINTS.maxSizeBytes) {
      setError(
        `Image "${file.name}" exceeds the ${IMAGE_CONSTRAINTS.maxSizeMb}MB maximum file size.`
      );
      return null;
    }

    const formData = new FormData();
    formData.append("file", file);

    const res = await uploadProductImageAction(formData);
    if (!res.success || !res.data) {
      setError(res.error ?? "Failed to upload image.");
      return null;
    }

    return res.data.url;
  };

  const handleMainImageSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setUploadingMain(true);
    try {
      const url = await validateAndUploadFile(file);
      if (url) {
        setMainImage(url);
      }
    } finally {
      setUploadingMain(false);
    }
  };

  const handleAdditionalImagesSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const remainingSlots =
      IMAGE_CONSTRAINTS.maxAdditionalImages - additionalImages.length;
    if (remainingSlots <= 0) {
      setError(
        `Maximum of ${IMAGE_CONSTRAINTS.maxAdditionalImages} additional images allowed.`
      );
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setError(null);
    setUploadingExtra(true);

    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        const url = await validateAndUploadFile(file);
        if (url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        setAdditionalImages((prev) =>
          [...prev, ...uploadedUrls].slice(
            0,
            IMAGE_CONSTRAINTS.maxAdditionalImages
          )
        );
      }
    } finally {
      setUploadingExtra(false);
    }
  };

  const handleAddSpecRow = () => {
    setSpecRows((prev) => [...prev, { key: "", value: "" }]);
  };

  const handleSpecChange = (
    index: number,
    field: "key" | "value",
    val: string
  ) => {
    setSpecRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: val } : row))
    );
  };

  const handleRemoveSpecRow = (index: number) => {
    setSpecRows((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!mainImage.trim()) {
      setError("Please upload a main product image before saving.");
      return;
    }

    const specsRecord: Record<string, string> = {};
    for (const row of specRows) {
      const k = row.key.trim();
      const v = row.value.trim();
      if (k && v) {
        specsRecord[k] = v;
      }
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim() || generateSlug(name),
      category,
      brand: brand.trim(),
      condition,
      price: Number(price),
      description: description.trim(),
      specs: specsRecord,
      main_image: mainImage.trim(),
      additional_images: additionalImages,
      in_stock: inStock,
      is_featured: isFeatured,
    };

    startTransition(async () => {
      const res =
        mode === "create"
          ? await createProductAction(payload)
          : await updateProductAction(initialProduct!.id, payload);

      if (!res.success) {
        setError(res.error ?? "Unable to save product.");
        return;
      }

      router.push("/studio-manage/products");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Core Information */}
      <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
        <h2 className="border-b border-[#EFECE6] pb-3 font-[family-name:var(--font-manrope)] text-base font-bold text-[#161513]">
          Basic Information
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="product-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Product Name *
            </label>
            <input
              id="product-name"
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Yamaha PSR-SX700 61-Key Arranger Workstation"
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="product-slug"
                className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
              >
                URL Slug *
              </label>
              <button
                type="button"
                onClick={() => {
                  setSlugLocked(false);
                  setSlug(generateSlug(name));
                }}
                className="text-xs font-medium text-[#997447] hover:underline"
              >
                Regenerate from name
              </button>
            </div>
            <input
              id="product-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugLocked(true);
                setSlug(e.target.value.toLowerCase());
              }}
              placeholder="yamaha-psr-sx700-arranger-workstation"
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 font-mono text-xs text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Category *
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(e) =>
                handleCategoryChange(e.target.value as ProductCategory)
              }
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            >
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.value}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-brand"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Brand *
            </label>
            <input
              id="product-brand"
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Yamaha, Fender, Pearl, Shure"
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-condition"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Condition *
            </label>
            <select
              id="product-condition"
              value={condition}
              onChange={(e) =>
                setCondition(e.target.value as ProductCondition)
              }
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            >
              {PRODUCT_CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-price"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Price in Naira (₦) *
            </label>
            <input
              id="product-price"
              type="number"
              required
              min="0"
              step="100"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="450000"
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="product-description"
              className="block text-xs font-semibold uppercase tracking-wider text-[#161513]"
            >
              Product Description *
            </label>
            <textarea
              id="product-description"
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide accurate product details, included accessories, and condition notes..."
              className="mt-1.5 w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3.5 py-2.5 text-sm leading-relaxed text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3 rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3">
            <input
              id="product-in-stock"
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="h-4 w-4 accent-[#997447]"
            />
            <label
              htmlFor="product-in-stock"
              className="cursor-pointer text-sm font-medium text-[#161513]"
            >
              In Stock (Available for immediate order)
            </label>
          </div>

          <div className="flex items-center gap-3 rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-4 py-3">
            <input
              id="product-featured"
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#997447]"
            />
            <label
              htmlFor="product-featured"
              className="cursor-pointer text-sm font-medium text-[#161513]"
            >
              Feature on Homepage
            </label>
          </div>
        </div>
      </div>

      {/* Product Photographs */}
      <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
        <h2 className="border-b border-[#EFECE6] pb-3 font-[family-name:var(--font-manrope)] text-base font-bold text-[#161513]">
          Product Photographs
        </h2>
        <p className="mt-2 text-xs text-[#66625C]">
          Accepted formats: JPEG, PNG, WebP. Maximum file size: 5MB per image.
        </p>

        {/* Main Image */}
        <div className="mt-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#161513]">
            Main Product Image *
          </label>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
            {mainImage ? (
              <div className="relative h-40 w-52 overflow-hidden rounded-sm border border-[#E5E0D8] bg-[#FAF8F5]">
                <Image
                  src={mainImage}
                  alt="Main product preview"
                  fill
                  unoptimized
                  className="object-contain p-2"
                />
                <button
                  type="button"
                  onClick={() => setMainImage("")}
                  aria-label="Remove main image"
                  className="absolute right-2 top-2 rounded-sm bg-white/90 p-1 text-red-700 shadow-sm hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-40 w-52 items-center justify-center rounded-sm border border-dashed border-[#C9C1B5] bg-[#FAF8F5] text-xs text-[#8A867E]">
                No main image selected
              </div>
            )}

            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-[#161513] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#161513] transition-colors hover:bg-[#161513] hover:text-white">
                {uploadingMain ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>
                  {uploadingMain
                    ? "Uploading..."
                    : mainImage
                      ? "Replace Main Image"
                      : "Upload Main Image"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleMainImageSelect}
                  disabled={uploadingMain}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Additional Images (Up to 3) */}
        <div className="mt-6 border-t border-[#EFECE6] pt-6">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#161513]">
              Additional Gallery Images ({additionalImages.length}/3)
            </label>
            {additionalImages.length < IMAGE_CONSTRAINTS.maxAdditionalImages && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#161513] hover:border-[#997447]">
                {uploadingExtra ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                <span>{uploadingExtra ? "Uploading..." : "Add Image(s)"}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAdditionalImagesSelect}
                  disabled={uploadingExtra}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {additionalImages.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {additionalImages.map((imgUrl, index) => (
                <div
                  key={`${imgUrl}-${index}`}
                  className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[#E5E0D8] bg-[#FAF8F5]"
                >
                  <Image
                    src={imgUrl}
                    alt={`Additional preview ${index + 1}`}
                    fill
                    unoptimized
                    className="object-contain p-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAdditionalImages((prev) =>
                        prev.filter((_, idx) => idx !== index)
                      )
                    }
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-2 top-2 rounded-sm bg-white/90 p-1 text-red-700 shadow-sm hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Technical Specifications */}
      <div className="rounded-sm border border-[#E5E0D8] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] pb-3">
          <div>
            <h2 className="font-[family-name:var(--font-manrope)] text-base font-bold text-[#161513]">
              Technical Specifications
            </h2>
            <p className="text-xs text-[#66625C]">
              Leave any unused row blank—only filled specifications are saved
              and displayed.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddSpecRow}
            className="inline-flex items-center gap-1.5 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#161513] hover:border-[#997447]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Specification</span>
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {specRows.map((row, index) => (
            <div key={index} className="flex items-center gap-3">
              <input
                type="text"
                value={row.key}
                onChange={(e) => handleSpecChange(index, "key", e.target.value)}
                placeholder="Specification (e.g. Body Material)"
                className="w-2/5 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                value={row.value}
                onChange={(e) =>
                  handleSpecChange(index, "value", e.target.value)
                }
                placeholder="Value (e.g. Solid Spruce Top)"
                className="flex-1 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleRemoveSpecRow(index)}
                aria-label="Remove specification row"
                className="rounded-sm p-2 text-[#66625C] hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Form Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/studio-manage/products"
          className="rounded-sm border border-[#D8D2C8] bg-white px-5 py-2.5 text-sm font-medium text-[#161513] hover:bg-[#F2EFE9]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending || uploadingMain || uploadingExtra}
          className="inline-flex items-center gap-2 rounded-sm bg-[#997447] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7D5D36] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>
            {isPending
              ? "Saving..."
              : mode === "create"
                ? "Publish Product"
                : "Save Changes"}
          </span>
        </button>
      </div>
    </form>
  );
}
