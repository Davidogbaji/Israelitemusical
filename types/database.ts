export type ProductCategory =
  | "Guitars"
  | "Drum Sets"
  | "Keyboards"
  | "Studio/PA"
  | "Microphones"
  | "Accessories";

export type ProductCondition = "Brand New" | "UK-Used";

export type ProductSortOption =
  | "featured"
  | "newest"
  | "price_asc"
  | "price_desc"
  | "alpha";

export type ProductSpecs = Record<string, string>;

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  brand: string;
  condition: ProductCondition;
  price: number;
  description: string;
  specs: ProductSpecs;
  main_image: string;
  additional_images: string[];
  in_stock: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface StoreSettings {
  id: number;
  business_hours: string;
  delivery_info: string;
  warranty_policy: string;
  returns_policy: string;
  faqs: FAQItem[];
  google_maps_url: string;
  updated_at: string;
}

export interface ProductFilterParams {
  query?: string;
  category?: ProductCategory | "";
  brand?: string;
  condition?: ProductCondition | "";
  availability?: "all" | "in_stock" | "out_of_stock";
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSortOption;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProductsResult {
  products: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  availableBrands: string[];
}
