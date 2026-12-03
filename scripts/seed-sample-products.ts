/**
 * OPTIONAL DEMONSTRATION SEED SCRIPT
 * ----------------------------------
 * Clearly labeled demonstration content for local/staging testing ONLY.
 * Never run automatically in production. Requires SUPABASE_SERVICE_ROLE_KEY.
 *
 * Usage:
 *   npm run seed:sample
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "node:fs";
import * as path from "node:path";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

interface SeedProduct {
  name: string;
  slug: string;
  category: string;
  brand: string;
  condition: string;
  price: number;
  description: string;
  specs: Record<string, string>;
  main_image: string;
  additional_images: string[];
  in_stock: boolean;
  is_featured: boolean;
}

const SAMPLE_DEMO_PRODUCTS: SeedProduct[] = [
  {
    name: "[DEMO] Yamaha F310 Acoustic Dreadnought Guitar",
    slug: "demo-yamaha-f310-acoustic-dreadnought-guitar",
    category: "Guitars",
    brand: "Yamaha",
    condition: "Brand New",
    price: 210000,
    description:
      "DEMONSTRATION SAMPLE ITEM: Full-size dreadnought acoustic guitar featuring a spruce top and meranti back and sides for balanced projection.",
    specs: {
      "Body Type": "Traditional Western Dreadnought",
      "Number of Strings": "6",
      "Body Material": "Spruce Top / Meranti Back & Sides",
      "Neck Material": "Nato",
      Finish: "Natural Gloss",
    },
    main_image: "/images/categories/guitars.jpg",
    additional_images: [],
    in_stock: true,
    is_featured: true,
  },
  {
    name: "[DEMO] Pearl Export EXX 5-Piece Acoustic Drum Set",
    slug: "demo-pearl-export-exx-5-piece-drum-set",
    category: "Drum Sets",
    brand: "Pearl",
    condition: "Brand New",
    price: 1250000,
    description:
      "DEMONSTRATION SAMPLE ITEM: 5-piece acoustic drum configuration built with blended poplar and Asian mahogany shells for live and church setups.",
    specs: {
      "Number of Pieces": "5-Piece",
      "Shell Material": "Poplar / Asian Mahogany",
      "Drum Sizes": "22x18 Bass, 10x7 & 12x8 Toms, 16x16 Floor, 14x5.5 Snare",
      "Hardware Included": "830 Series Hardware Pack",
      "Cymbals Included": "Contact store to confirm cymbal bundle",
    },
    main_image: "/images/categories/drums.jpg",
    additional_images: [],
    in_stock: true,
    is_featured: true,
  },
  {
    name: "[DEMO] Roland RD-88 88-Key Stage Piano",
    slug: "demo-roland-rd-88-stage-piano",
    category: "Keyboards",
    brand: "Roland",
    condition: "UK-Used",
    price: 1450000,
    description:
      "DEMONSTRATION SAMPLE ITEM: Portable 88-key weighted stage piano with SuperNATURAL piano and ZEN-Core sound engines.",
    specs: {
      "Number of Keys": "88 (PHA-4 Standard Weighted)",
      "Sound Engine": "ZEN-Core & SuperNATURAL Piano",
      Connectivity: "1/4-inch Main Out, Mic In, USB Audio/MIDI",
      "Built-in Features": "Onboard stereo speaker system",
    },
    main_image: "/images/categories/keyboards.jpg",
    additional_images: [],
    in_stock: true,
    is_featured: true,
  },
  {
    name: "[DEMO] Shure SM58 Cardioid Dynamic Vocal Microphone",
    slug: "demo-shure-sm58-dynamic-vocal-microphone",
    category: "Microphones",
    brand: "Shure",
    condition: "Brand New",
    price: 165000,
    description:
      "DEMONSTRATION SAMPLE ITEM: Industry-standard cardioid dynamic vocal microphone tuned for clear live vocal reproduction.",
    specs: {
      "Microphone Type": "Dynamic",
      "Polar Pattern": "Cardioid",
      "Frequency Response": "50 Hz - 15 kHz",
      Connectivity: "3-Pin XLR",
    },
    main_image: "/images/categories/microphones.jpg",
    additional_images: [],
    in_stock: true,
    is_featured: true,
  },
  {
    name: "[DEMO] Soundcraft Signature 12 MTK Mixing Console",
    slug: "demo-soundcraft-signature-12-mtk-mixer",
    category: "Studio/PA",
    brand: "Soundcraft",
    condition: "Brand New",
    price: 680000,
    description:
      "DEMONSTRATION SAMPLE ITEM: 12-input analog mixing console with Ghost mic preamps, Lexicon effects, and multi-track USB interface.",
    specs: {
      "Equipment Type": "Analog Mixer with USB Interface",
      Channels: "12 Inputs",
      Connectivity: "XLR, 1/4-inch Line, 14-in/12-out USB",
    },
    main_image: "/images/categories/studio-pa.jpg",
    additional_images: [],
    in_stock: true,
    is_featured: false,
  },
  {
    name: "[DEMO] Braided XLR & Instrument Cable Stage Pack",
    slug: "demo-braided-xlr-instrument-cable-pack",
    category: "Accessories",
    brand: "Fender",
    condition: "Brand New",
    price: 45000,
    description:
      "DEMONSTRATION SAMPLE ITEM: Durable stage accessory bundle for guitars, keyboards, and microphones.",
    specs: {
      "Accessory Type": "Audio Cables & Stage Essentials",
      Compatibility: "Guitars, Keyboards, Microphones, Mixers",
    },
    main_image: "/images/categories/accessories.jpg",
    additional_images: [],
    in_stock: false,
    is_featured: false,
  },
];

async function run() {
  console.log(
    "Inserting clearly labeled [DEMO] sample products into Supabase..."
  );

  for (const product of SAMPLE_DEMO_PRODUCTS) {
    const { error } = await supabase
      .from("products")
      .upsert(product, { onConflict: "slug" });

    if (error) {
      console.error(`Failed to seed ${product.slug}:`, error.message);
    } else {
      console.log(`Seeded: ${product.name}`);
    }
  }

  console.log("Done. Remember to delete [DEMO] items before going live.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
