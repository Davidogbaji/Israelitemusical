import { BUSINESS_CONFIG } from "@/lib/config/business";
import { formatPriceNumber } from "@/lib/utils/format";

export type WhatsAppLine = "primary" | "secondary";

export function getWhatsAppNumber(line: WhatsAppLine = "primary"): string {
  return line === "secondary"
    ? BUSINESS_CONFIG.contact.secondary.digits
    : BUSINESS_CONFIG.contact.primary.digits;
}

export function getWhatsAppDisplayNumber(line: WhatsAppLine = "primary"): string {
  return line === "secondary"
    ? BUSINESS_CONFIG.contact.secondary.display
    : BUSINESS_CONFIG.contact.primary.display;
}

/**
 * Builds a general WhatsApp inquiry URL using the configured business numbers.
 */
export function buildGeneralWhatsAppUrl(
  message = "Hello Isrealites Musical Ventures, I would like to make an enquiry about your musical instruments.",
  line: WhatsAppLine = "primary"
): string {
  const phone = getWhatsAppNumber(line);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a product-specific WhatsApp order / availability inquiry URL.
 * Strictly uses environment-backed business WhatsApp numbers.
 */
export function buildProductWhatsAppUrl(params: {
  productName: string;
  brand: string;
  price: number;
  productUrl: string;
  inStock: boolean;
  line?: WhatsAppLine;
}): string {
  const {
    productName,
    brand,
    price,
    productUrl,
    inStock,
    line = "primary",
  } = params;

  const phone = getWhatsAppNumber(line);
  const formattedPrice = formatPriceNumber(price);

  const message = inStock
    ? `Hello Isrealites Musical Ventures, I am interested in the following product:

Product: ${productName}
Brand: ${brand}
Price: ₦${formattedPrice}
Product Link: ${productUrl}

Please confirm availability and provide further ordering information.

Thank you.`
    : `Hello Isrealites Musical Ventures, I would like to enquire about future availability for the following out-of-stock product:

Product: ${productName}
Brand: ${brand}
Listed Price: ₦${formattedPrice}
Product Link: ${productUrl}

Please let me know when this item may be back in stock or if you have a similar alternative.

Thank you.`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
