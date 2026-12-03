"use server";

import { revalidatePath } from "next/cache";
import { verifyStoreOwner } from "@/lib/auth/owner";
import { IMAGE_CONSTRAINTS } from "@/lib/config/categories";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  imageUploadMetaSchema,
  productInputSchema,
  quickPriceSchema,
} from "@/lib/validation/product";

export interface ActionResponse<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

function verifyImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;

  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    const riff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return riff && webp;
  }

  return false;
}

function extractStoragePathFromUrl(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${IMAGE_CONSTRAINTS.bucketName}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  const path = publicUrl.slice(idx + marker.length).split("?")[0];
  return path ? decodeURIComponent(path) : null;
}

function getExtensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}

export async function uploadProductImageAction(
  formData: FormData
): Promise<ActionResponse<{ url: string; path: string }>> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized. Owner authentication required." };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { success: false, error: "No image file was provided." };
  }

  const metaValidation = imageUploadMetaSchema.safeParse({
    fileName: file.name,
    mimeType: file.type,
    fileSize: file.size,
  });

  if (!metaValidation.success) {
    return {
      success: false,
      error:
        metaValidation.error.issues[0]?.message ?? "Invalid image file metadata.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  if (!verifyImageMagicBytes(bytes, file.type)) {
    return {
      success: false,
      error:
        "File content does not match a valid JPEG, PNG, or WebP image.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const ext = getExtensionForMime(file.type);
  const randomToken = crypto.randomUUID();
  const storagePath = `products/${Date.now()}-${randomToken}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(IMAGE_CONSTRAINTS.bucketName)
    .upload(storagePath, bytes, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    return {
      success: false,
      error: "Failed to upload image to storage. Please verify storage permissions.",
    };
  }

  const { data: publicUrlData } = supabase.storage
    .from(IMAGE_CONSTRAINTS.bucketName)
    .getPublicUrl(storagePath);

  return {
    success: true,
    data: {
      url: publicUrlData.publicUrl,
      path: storagePath,
    },
  };
}

export async function deleteStorageImageByUrlAction(
  imageUrl: string
): Promise<ActionResponse> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized." };
  }

  const storagePath = extractStoragePathFromUrl(imageUrl);
  if (!storagePath) {
    return { success: true };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { error } = await supabase.storage
    .from(IMAGE_CONSTRAINTS.bucketName)
    .remove([storagePath]);

  if (error) {
    return { success: false, error: "Unable to delete image from storage." };
  }

  return { success: true };
}

export async function createProductAction(
  input: unknown
): Promise<ActionResponse<{ id: string; slug: string }>> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized. Owner authentication required." };
  }

  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid product data.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { data: existingSlug } = await supabase
    .from("products")
    .select("id")
    .eq("slug", parsed.data.slug)
    .maybeSingle();

  if (existingSlug) {
    return {
      success: false,
      error: `A product with slug "${parsed.data.slug}" already exists. Choose a unique slug.`,
    };
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      category: parsed.data.category,
      brand: parsed.data.brand,
      condition: parsed.data.condition,
      price: parsed.data.price,
      description: parsed.data.description,
      specs: parsed.data.specs,
      main_image: parsed.data.main_image,
      additional_images: parsed.data.additional_images,
      in_stock: parsed.data.in_stock,
      is_featured: parsed.data.is_featured,
    })
    .select("id, slug")
    .single();

  if (error || !data) {
    console.error("createProductAction insert failed:", error?.code, error?.message);
    if (error?.code === "23505") {
      return {
        success: false,
        error: `A product with slug "${parsed.data.slug}" already exists. Choose a unique slug.`,
      };
    }
    if (error?.code === "42501") {
      return {
        success: false,
        error:
          "Database permission denied (42501). Run database/fix_permissions.sql in the Supabase SQL Editor and verify your owner account is in store_owners.",
      };
    }
    return {
      success: false,
      error: "Failed to save product. Please verify database permissions and try again.",
    };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${data.slug}`);
  revalidatePath("/studio-manage");
  revalidatePath("/studio-manage/products");
  revalidatePath("/sitemap.xml");

  return {
    success: true,
    data: { id: String(data.id), slug: String(data.slug) },
  };
}

export async function updateProductAction(
  id: string,
  input: unknown
): Promise<ActionResponse<{ id: string; slug: string }>> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized. Owner authentication required." };
  }

  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid product data.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { data: existingProduct } = await supabase
    .from("products")
    .select("id, slug, main_image, additional_images")
    .eq("id", id)
    .maybeSingle();

  if (!existingProduct) {
    return { success: false, error: "Product not found." };
  }

  const { data: slugConflict } = await supabase
    .from("products")
    .select("id")
    .eq("slug", parsed.data.slug)
    .neq("id", id)
    .maybeSingle();

  if (slugConflict) {
    return {
      success: false,
      error: `Another product already uses slug "${parsed.data.slug}".`,
    };
  }

  const { data, error } = await supabase
    .from("products")
    .update({
      name: parsed.data.name,
      slug: parsed.data.slug,
      category: parsed.data.category,
      brand: parsed.data.brand,
      condition: parsed.data.condition,
      price: parsed.data.price,
      description: parsed.data.description,
      specs: parsed.data.specs,
      main_image: parsed.data.main_image,
      additional_images: parsed.data.additional_images,
      in_stock: parsed.data.in_stock,
      is_featured: parsed.data.is_featured,
    })
    .eq("id", id)
    .select("id, slug")
    .single();

  if (error || !data) {
    return { success: false, error: "Failed to update product." };
  }

  // Safely clean up any replaced storage images
  const oldUrls = [
    String(existingProduct.main_image ?? ""),
    ...(Array.isArray(existingProduct.additional_images)
      ? existingProduct.additional_images.map(String)
      : []),
  ];
  const newUrls = new Set([
    parsed.data.main_image,
    ...parsed.data.additional_images,
  ]);
  const removedPaths = oldUrls
    .filter((url) => url && !newUrls.has(url))
    .map(extractStoragePathFromUrl)
    .filter((path): path is string => Boolean(path));

  if (removedPaths.length > 0) {
    await supabase.storage
      .from(IMAGE_CONSTRAINTS.bucketName)
      .remove(removedPaths);
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${existingProduct.slug}`);
  revalidatePath(`/product/${data.slug}`);
  revalidatePath("/studio-manage");
  revalidatePath("/studio-manage/products");
  revalidatePath("/sitemap.xml");

  return {
    success: true,
    data: { id: String(data.id), slug: String(data.slug) },
  };
}

export async function quickUpdateProductPriceAction(
  input: unknown
): Promise<ActionResponse> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized." };
  }

  const parsed = quickPriceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid price.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { data, error } = await supabase
    .from("products")
    .update({ price: parsed.data.price })
    .eq("id", parsed.data.id)
    .select("slug")
    .single();

  if (error || !data) {
    return { success: false, error: "Unable to update product price." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${data.slug}`);
  revalidatePath("/studio-manage");
  revalidatePath("/studio-manage/products");

  return { success: true };
}

export async function toggleProductStockAction(
  id: string,
  inStock: boolean
): Promise<ActionResponse> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { data, error } = await supabase
    .from("products")
    .update({ in_stock: inStock })
    .eq("id", id)
    .select("slug")
    .single();

  if (error || !data) {
    return { success: false, error: "Unable to update availability." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${data.slug}`);
  revalidatePath("/studio-manage");
  revalidatePath("/studio-manage/products");

  return { success: true };
}

export async function toggleProductFeaturedAction(
  id: string,
  isFeatured: boolean
): Promise<ActionResponse> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { data, error } = await supabase
    .from("products")
    .update({ is_featured: isFeatured })
    .eq("id", id)
    .select("slug")
    .single();

  if (error || !data) {
    return { success: false, error: "Unable to update featured status." };
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${data.slug}`);
  revalidatePath("/studio-manage");
  revalidatePath("/studio-manage/products");

  return { success: true };
}

export async function deleteProductAction(
  id: string
): Promise<ActionResponse> {
  const auth = await verifyStoreOwner();
  if (!auth.authorized) {
    return { success: false, error: "Unauthorized." };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { success: false, error: "Supabase is not configured." };
  }

  const { data: product, error: fetchError } = await supabase
    .from("products")
    .select("id, slug, main_image, additional_images")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !product) {
    return { success: false, error: "Product not found." };
  }

  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return { success: false, error: "Failed to delete product from database." };
  }

  // Safely remove associated Supabase Storage objects
  const candidateUrls = [
    String(product.main_image ?? ""),
    ...(Array.isArray(product.additional_images)
      ? product.additional_images.map(String)
      : []),
  ];

  const storagePaths = candidateUrls
    .map(extractStoragePathFromUrl)
    .filter((p): p is string => Boolean(p));

  if (storagePaths.length > 0) {
    await supabase.storage
      .from(IMAGE_CONSTRAINTS.bucketName)
      .remove(storagePaths);
  }

  revalidatePath("/");
  revalidatePath("/shop");
  revalidatePath(`/product/${product.slug}`);
  revalidatePath("/studio-manage");
  revalidatePath("/studio-manage/products");
  revalidatePath("/sitemap.xml");

  return { success: true };
}
