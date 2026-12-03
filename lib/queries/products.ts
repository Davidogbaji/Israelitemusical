import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  PaginatedProductsResult,
  Product,
  ProductFilterParams,
} from "@/types/database";

function normalizeProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: row.category as Product["category"],
    brand: String(row.brand),
    condition: row.condition as Product["condition"],
    price: Number(row.price ?? 0),
    description: String(row.description ?? ""),
    specs:
      row.specs && typeof row.specs === "object" && !Array.isArray(row.specs)
        ? (row.specs as Record<string, string>)
        : {},
    main_image: String(row.main_image ?? ""),
    additional_images: Array.isArray(row.additional_images)
      ? row.additional_images.map(String)
      : [],
    in_stock: Boolean(row.in_stock),
    is_featured: Boolean(row.is_featured),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function sanitizePostgrestSearch(raw: string): string {
  return raw
    .replace(/[,()*%\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

export async function getFeaturedProducts(limit = 4): Promise<{
  products: Product[];
  configured: boolean;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { products: [], configured: false, error: null };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { products: [], configured: true, error: "Unable to load featured products." };
  }

  return {
    products: (data ?? []).map((row) => normalizeProductRow(row)),
    configured: true,
    error: null,
  };
}

export async function getNewArrivals(limit = 4): Promise<{
  products: Product[];
  configured: boolean;
  error: string | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { products: [], configured: false, error: null };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { products: [], configured: true, error: "Unable to load new arrivals." };
  }

  return {
    products: (data ?? []).map((row) => normalizeProductRow(row)),
    configured: true,
    error: null,
  };
}

export async function getCatalogProducts(
  filters: ProductFilterParams
): Promise<
  PaginatedProductsResult & { configured: boolean; error: string | null }
> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(48, Math.max(1, filters.pageSize ?? 12));

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      products: [],
      totalCount: 0,
      page,
      pageSize,
      totalPages: 0,
      availableBrands: [],
      configured: false,
      error: null,
    };
  }

  let queryBuilder = supabase
    .from("products")
    .select("*", { count: "exact" });

  if (filters.category) {
    queryBuilder = queryBuilder.eq("category", filters.category);
  }

  if (filters.brand) {
    queryBuilder = queryBuilder.ilike("brand", filters.brand.trim());
  }

  if (filters.condition) {
    queryBuilder = queryBuilder.eq("condition", filters.condition);
  }

  if (filters.availability === "in_stock") {
    queryBuilder = queryBuilder.eq("in_stock", true);
  } else if (filters.availability === "out_of_stock") {
    queryBuilder = queryBuilder.eq("in_stock", false);
  }

  if (
    typeof filters.minPrice === "number" &&
    Number.isFinite(filters.minPrice) &&
    filters.minPrice >= 0
  ) {
    queryBuilder = queryBuilder.gte("price", filters.minPrice);
  }

  if (
    typeof filters.maxPrice === "number" &&
    Number.isFinite(filters.maxPrice) &&
    filters.maxPrice >= 0
  ) {
    queryBuilder = queryBuilder.lte("price", filters.maxPrice);
  }

  if (filters.query) {
    const clean = sanitizePostgrestSearch(filters.query);
    if (clean) {
      queryBuilder = queryBuilder.or(
        `name.ilike.%${clean}%,brand.ilike.%${clean}%,category.ilike.%${clean}%,description.ilike.%${clean}%`
      );
    }
  }

  switch (filters.sort) {
    case "price_asc":
      queryBuilder = queryBuilder
        .order("price", { ascending: true })
        .order("created_at", { ascending: false });
      break;
    case "price_desc":
      queryBuilder = queryBuilder
        .order("price", { ascending: false })
        .order("created_at", { ascending: false });
      break;
    case "alpha":
      queryBuilder = queryBuilder.order("name", { ascending: true });
      break;
    case "newest":
      queryBuilder = queryBuilder.order("created_at", { ascending: false });
      break;
    case "featured":
    default:
      queryBuilder = queryBuilder
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });
      break;
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  queryBuilder = queryBuilder.range(from, to);

  const [{ data, count, error }, brandsRes] = await Promise.all([
    queryBuilder,
    supabase.from("products").select("brand"),
  ]);

  if (error) {
    return {
      products: [],
      totalCount: 0,
      page,
      pageSize,
      totalPages: 0,
      availableBrands: [],
      configured: true,
      error: "Unable to load products right now. Please try again shortly.",
    };
  }

  const brandMap = new Map<string, string>();
  for (const row of brandsRes.data ?? []) {
    const rawBrand = String((row as { brand?: unknown }).brand ?? "").trim();
    if (rawBrand) {
      const key = rawBrand.toLowerCase();
      if (!brandMap.has(key)) {
        brandMap.set(key, rawBrand);
      }
    }
  }

  const availableBrands = Array.from(brandMap.values()).sort((a, b) =>
    a.localeCompare(b)
  );
  const totalCount = count ?? 0;

  return {
    products: (data ?? []).map((row) => normalizeProductRow(row)),
    totalCount,
    page,
    pageSize,
    totalPages: Math.ceil(totalCount / pageSize),
    availableBrands,
    configured: true,
    error: null,
  };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  relatedProducts: Product[];
  configured: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { product: null, relatedProducts: [], configured: false };
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) {
    return { product: null, relatedProducts: [], configured: true };
  }

  const product = normalizeProductRow(data);

  const { data: relatedData } = await supabase
    .from("products")
    .select("*")
    .eq("category", product.category)
    .neq("id", product.id)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(4);

  return {
    product,
    relatedProducts: (relatedData ?? []).map((row) => normalizeProductRow(row)),
    configured: true,
  };
}

export async function getProductById(id: string): Promise<Product | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return normalizeProductRow(data);
}

export async function getAdminDashboardStats(): Promise<{
  totalProducts: number;
  inStockProducts: number;
  outOfStockProducts: number;
  featuredProducts: number;
  recentProducts: Product[];
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      totalProducts: 0,
      inStockProducts: 0,
      outOfStockProducts: 0,
      featuredProducts: 0,
      recentProducts: [],
    };
  }

  const [totalRes, inStockRes, outOfStockRes, featuredRes, recentRes] =
    await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("in_stock", true),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("in_stock", false),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("is_featured", true),
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  return {
    totalProducts: totalRes.count ?? 0,
    inStockProducts: inStockRes.count ?? 0,
    outOfStockProducts: outOfStockRes.count ?? 0,
    featuredProducts: featuredRes.count ?? 0,
    recentProducts: (recentRes.data ?? []).map((row) =>
      normalizeProductRow(row)
    ),
  };
}

export async function getAllProductSlugs(): Promise<
  Array<{ slug: string; updated_at: string }>
> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("products")
    .select("slug, updated_at")
    .order("updated_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    slug: String(row.slug),
    updated_at: String(row.updated_at),
  }));
}
