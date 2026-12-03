import { MessageCircle } from "lucide-react";
import { BUSINESS_CONFIG } from "@/lib/config/business";
import { cn } from "@/lib/utils/cn";
import {
  buildGeneralWhatsAppUrl,
  buildProductWhatsAppUrl,
  type WhatsAppLine,
} from "@/lib/utils/whatsapp";

interface GeneralWhatsAppButtonProps {
  label?: string;
  message?: string;
  line?: WhatsAppLine;
  variant?: "primary" | "secondary" | "outline" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function GeneralWhatsAppButton({
  label = "WhatsApp Us",
  message,
  line = "primary",
  variant = "primary",
  size = "md",
  className,
}: GeneralWhatsAppButtonProps) {
  const href = buildGeneralWhatsAppUrl(message, line);

  const variantClasses = {
    primary:
      "bg-[#997447] text-white hover:bg-[#7D5D36] border border-transparent",
    secondary:
      "bg-[#161513] text-white hover:bg-[#2C2925] border border-transparent",
    outline:
      "bg-white text-[#161513] border border-[#D8D2C8] hover:border-[#997447] hover:text-[#7D5D36]",
    dark: "bg-[#24221F] text-white border border-[#3B3732] hover:border-[#997447]",
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2.5 text-sm gap-2",
    lg: "px-6 py-3.5 text-sm font-semibold gap-2.5",
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center rounded-sm font-medium transition-colors duration-150",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}

interface ProductWhatsAppActionsProps {
  productName: string;
  brand: string;
  price: number;
  productSlug: string;
  inStock: boolean;
  compact?: boolean;
}

export function ProductWhatsAppActions({
  productName,
  brand,
  price,
  productSlug,
  inStock,
  compact = false,
}: ProductWhatsAppActionsProps) {
  const productUrl = `${BUSINESS_CONFIG.siteUrl}/product/${productSlug}`;

  const primaryHref = buildProductWhatsAppUrl({
    productName,
    brand,
    price,
    productUrl,
    inStock,
    line: "primary",
  });

  const secondaryHref = buildProductWhatsAppUrl({
    productName,
    brand,
    price,
    productUrl,
    inStock,
    line: "secondary",
  });

  if (compact) {
    return (
      <a
        href={primaryHref}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 rounded-sm px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors",
          inStock
            ? "bg-[#997447] text-white hover:bg-[#7D5D36]"
            : "border border-[#D8D2C8] bg-[#FAF8F5] text-[#161513] hover:border-[#997447]"
        )}
      >
        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
        <span>{inStock ? "Order on WhatsApp" : "Enquire Availability"}</span>
      </a>
    );
  }

  return (
    <div className="space-y-3">
      {inStock ? (
        <a
          href={primaryHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2.5 rounded-sm bg-[#997447] px-6 py-4 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#7D5D36]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>Order / Inquire on WhatsApp</span>
        </a>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-sm border border-[#E5E0D8] bg-[#F2EFE9] px-6 py-3.5 text-sm font-medium uppercase tracking-wider text-[#8A867E]"
          >
            Currently Out of Stock
          </button>
          <a
            href={primaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2.5 rounded-sm bg-[#161513] px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#2C2925]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>Enquire Future Availability on WhatsApp</span>
          </a>
        </div>
      )}

      <a
        href={secondaryHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#D8D2C8] bg-white px-5 py-3 text-xs font-medium text-[#161513] transition-colors hover:border-[#997447] hover:bg-[#FAF8F5]"
      >
        <MessageCircle className="h-3.5 w-3.5 text-[#997447]" />
        <span>
          Or message our second line ({BUSINESS_CONFIG.contact.secondary.display})
        </span>
      </a>
    </div>
  );
}
