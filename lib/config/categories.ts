import type {
  ProductCategory,
  ProductCondition,
  ProductSortOption,
} from "@/types/database";

export interface CategoryMeta {
  value: ProductCategory;
  label: string;
  homepageTitle: string;
  shortDescription: string;
  image: string;
  specSuggestions: string[];
}

export const PRODUCT_CATEGORIES: readonly CategoryMeta[] = [
  {
    value: "Guitars",
    label: "Guitars",
    homepageTitle: "Guitars",
    shortDescription:
      "Acoustic, electric, and bass guitars crafted for stage, studio, and worship.",
    image: "/images/categories/guitars.jpg",
    specSuggestions: [
      "Body Type",
      "Number of Strings",
      "Body Material",
      "Neck Material",
      "Pickup Configuration",
      "Finish",
    ],
  },
  {
    value: "Drum Sets",
    label: "Drum Sets",
    homepageTitle: "Drum Sets",
    shortDescription:
      "Complete acoustic and electronic drum kits, shells, hardware, and cymbals.",
    image: "/images/categories/drums.jpg",
    specSuggestions: [
      "Number of Pieces",
      "Shell Material",
      "Drum Sizes",
      "Hardware Included",
      "Cymbals Included",
    ],
  },
  {
    value: "Keyboards",
    label: "Keyboards",
    homepageTitle: "Keyboards & Digital Pianos",
    shortDescription:
      "Workstations, arranger keyboards, stage pianos, and weighted 88-key models.",
    image: "/images/categories/keyboards.jpg",
    specSuggestions: [
      "Number of Keys",
      "Polyphony",
      "Sound Engine",
      "Connectivity",
      "Built-in Features",
    ],
  },
  {
    value: "Studio/PA",
    label: "Studio/PA",
    homepageTitle: "Studio & PA Equipment",
    shortDescription:
      "Mixers, active speakers, power amplifiers, studio monitors, and audio interfaces.",
    image: "/images/categories/studio-pa.jpg",
    specSuggestions: [
      "Equipment Type",
      "Channels",
      "Frequency Response",
      "Power Rating",
      "Connectivity",
    ],
  },
  {
    value: "Microphones",
    label: "Microphones",
    homepageTitle: "Microphones",
    shortDescription:
      "Wired, wireless, dynamic, and condenser microphones for vocals and instruments.",
    image: "/images/categories/microphones.jpg",
    specSuggestions: [
      "Microphone Type",
      "Polar Pattern",
      "Frequency Response",
      "Connectivity",
      "Included Accessories",
    ],
  },
  {
    value: "Accessories",
    label: "Accessories",
    homepageTitle: "Musical Accessories",
    shortDescription:
      "Cables, stands, pedals, cases, strings, tuners, and essential stage gear.",
    image: "/images/categories/accessories.jpg",
    specSuggestions: [
      "Accessory Type",
      "Compatibility",
      "Material",
      "Dimensions / Length",
    ],
  },
] as const;

export const CATEGORY_VALUES: ProductCategory[] = PRODUCT_CATEGORIES.map(
  (c) => c.value
);

export const PRODUCT_CONDITIONS: readonly ProductCondition[] = [
  "Brand New",
  "UK-Used",
] as const;

export const COMMON_BRANDS: readonly string[] = [
  "Yamaha",
  "Fender",
  "Roland",
  "Pearl",
  "Shure",
  "Casio",
  "Gibson",
  "Ibanez",
  "Korg",
  "Behringer",
  "Soundcraft",
  "Tama",
  "Sennheiser",
  "PreSonus",
  "Focusrite",
  "JBL",
  "QSC",
  "Boss",
] as const;

export const SORT_OPTIONS: readonly {
  value: ProductSortOption;
  label: string;
}[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "alpha", label: "Alphabetical" },
] as const;

export const IMAGE_CONSTRAINTS = {
  maxSizeBytes: 5 * 1024 * 1024, // 5MB
  maxSizeMb: 5,
  maxAdditionalImages: 3,
  allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  bucketName: "product-images",
} as const;
