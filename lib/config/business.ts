/**
 * Business constants and immutable WhatsApp contact configuration.
 *
 * SECURITY RULE:
 * Official WhatsApp numbers MUST come from environment variables (with verified
 * defaults for ISREALITES MUSICAL VENTURES) and MUST NOT be editable via the
 * admin dashboard or overridden by untrusted database records.
 */

function sanitizePhoneDigits(raw: string | undefined, fallback: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : fallback;
}

function formatInternationalDisplay(digits: string): string {
  return `+${digits}`;
}

const PRIMARY_WHATSAPP_DIGITS = sanitizePhoneDigits(
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  "2348033867884"
);

const SECONDARY_WHATSAPP_DIGITS = sanitizePhoneDigits(
  process.env.NEXT_PUBLIC_SECONDARY_WHATSAPP_NUMBER,
  "2348025541721"
);

export const BUSINESS_CONFIG = {
  name: "ISREALITES MUSICAL VENTURES",
  shortName: "Isrealites Musical",
  category: "Musical Instruments and Professional Audio Equipment",
  location: {
    short: "Alaba International Market, Ojo, Lagos, Nigeria",
    full: "Alaba International Market, Ojo, Lagos State, Nigeria",
  },
  currency: {
    code: "NGN",
    symbol: "₦",
    locale: "en-NG",
  },
  contact: {
    primary: {
      digits: PRIMARY_WHATSAPP_DIGITS,
      display: formatInternationalDisplay(PRIMARY_WHATSAPP_DIGITS),
      telHref: `tel:+${PRIMARY_WHATSAPP_DIGITS}`,
      label: "Primary Line",
    },
    secondary: {
      digits: SECONDARY_WHATSAPP_DIGITS,
      display: formatInternationalDisplay(SECONDARY_WHATSAPP_DIGITS),
      telHref: `tel:+${SECONDARY_WHATSAPP_DIGITS}`,
      label: "Secondary Line",
    },
  },
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://isrealitesmusical.com"
  ).replace(/\/+$/, ""),
} as const;
