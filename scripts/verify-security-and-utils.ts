import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { checkRateLimit, resetRateLimit } from "../lib/security/rate-limit";
import { formatNaira, generateSlug } from "../lib/utils/format";
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
} from "../lib/utils/whatsapp";
import { productInputSchema } from "../lib/validation/product";
import { storeSettingsSchema } from "../lib/validation/settings";

console.log("Running unit & security verification checks...");

// 1. Naira formatting & slug generation
assert.equal(formatNaira(450000), "₦450,000");
assert.equal(formatNaira(0), "₦0");
assert.equal(
  generateSlug("Yamaha PSR-SX700 61-Key Workstation!"),
  "yamaha-psr-sx700-61-key-workstation"
);

// 2. WhatsApp URL generation & encoding
const primaryUrl = buildProductWhatsAppUrl({
  productName: "Yamaha F310 Acoustic Guitar",
  brand: "Yamaha",
  price: 210000,
  productUrl: "https://isrealitesmusical.com/product/yamaha-f310",
  inStock: true,
  line: "primary",
});
assert.ok(primaryUrl.startsWith("https://wa.me/2348033867884?text="));
assert.ok(decodeURIComponent(primaryUrl).includes("₦210,000"));
assert.ok(decodeURIComponent(primaryUrl).includes("Yamaha F310 Acoustic Guitar"));

const secondaryOutUrl = buildProductWhatsAppUrl({
  productName: "Roland RD-88",
  brand: "Roland",
  price: 1450000,
  productUrl: "https://isrealitesmusical.com/product/roland-rd-88",
  inStock: false,
  line: "secondary",
});
assert.ok(secondaryOutUrl.startsWith("https://wa.me/2348025541721?text="));
assert.ok(decodeURIComponent(secondaryOutUrl).includes("out-of-stock"));

assert.ok(
  buildGeneralWhatsAppUrl().startsWith("https://wa.me/2348033867884?text=")
);

// 3. Zod Product Validation
const validProduct = productInputSchema.safeParse({
  name: "Fender Player Stratocaster",
  slug: "fender-player-stratocaster",
  category: "Guitars",
  brand: "Fender",
  condition: "Brand New",
  price: 950000,
  description: "Authentic electric guitar with alder body and maple neck.",
  specs: { "Body Material": "Alder", "Number of Strings": "6" },
  main_image: "https://example.supabase.co/storage/v1/object/public/product-images/a.jpg",
  additional_images: [],
  in_stock: true,
  is_featured: false,
});
assert.equal(validProduct.success, true);

const negativePrice = productInputSchema.safeParse({
  ...validProduct.data,
  price: -100,
});
assert.equal(negativePrice.success, false);

const tooManyImages = productInputSchema.safeParse({
  ...validProduct.data,
  additional_images: [
    "/images/categories/guitars.jpg",
    "/images/categories/guitars.jpg",
    "/images/categories/guitars.jpg",
    "/images/categories/guitars.jpg",
  ],
});
assert.equal(tooManyImages.success, false);

const badImageProtocol = productInputSchema.safeParse({
  ...validProduct.data,
  main_image: "javascript:alert(1)",
});
assert.equal(badImageProtocol.success, false);

// 4. Store settings URL validation
const badMapsUrl = storeSettingsSchema.safeParse({
  business_hours: "Contact us for details",
  delivery_info: "Contact us for details",
  warranty_policy: "Contact us for details",
  returns_policy: "Contact us for details",
  google_maps_url: "https://evil.example.com/phish",
  faqs: [],
});
assert.equal(badMapsUrl.success, false);

// 5. Rate limiter sliding window
const testKey = "verify-rate-limit-test";
resetRateLimit(testKey);
assert.equal(checkRateLimit(testKey, { maxAttempts: 2, windowMs: 60000 }).allowed, true);
assert.equal(checkRateLimit(testKey, { maxAttempts: 2, windowMs: 60000 }).allowed, true);
const blocked = checkRateLimit(testKey, { maxAttempts: 2, windowMs: 60000 });
assert.equal(blocked.allowed, false);
assert.ok(blocked.retryAfterSeconds > 0);
resetRateLimit(testKey);

// 6. Verify SUPABASE_SERVICE_ROLE_KEY is never referenced in client-side code
function scanDir(dir: string) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git" || entry.name === "scripts") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry.name)) {
      const content = fs.readFileSync(full, "utf8").trimStart();
      const isClient = content.startsWith('"use client"') || content.startsWith("'use client'");
      if (isClient && content.includes("SUPABASE_SERVICE_ROLE_KEY")) {
        throw new Error(`Client file references SUPABASE_SERVICE_ROLE_KEY: ${full}`);
      }
      if (isClient && content.includes("supabase/admin")) {
        throw new Error(`Client file imports supabase/admin: ${full}`);
      }
    }
  }
}

scanDir(process.cwd());

console.log("All unit & security checks passed.");
