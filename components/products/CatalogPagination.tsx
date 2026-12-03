import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface CatalogPaginationProps {
  currentPage: number;
  totalPages: number;
  searchParams: Record<string, string | string[] | undefined>;
}

export function CatalogPagination({
  currentPage,
  totalPages,
  searchParams,
}: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  const buildPageHref = (page: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (key === "page") continue;
      if (typeof value === "string" && value.trim()) {
        params.set(key, value);
      }
    }
    if (page > 1) {
      params.set("page", String(page));
    }
    const qs = params.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, currentPage - 3),
    Math.min(totalPages, currentPage + 2)
  );

  return (
    <nav
      className="mt-10 flex items-center justify-center gap-2 border-t border-[#E5E0D8] pt-8"
      aria-label="Catalog Pagination"
    >
      {currentPage > 1 ? (
        <Link
          href={buildPageHref(currentPage - 1)}
          className="inline-flex items-center gap-1 rounded-sm border border-[#D8D2C8] bg-white px-3 py-2 text-sm text-[#161513] transition-colors hover:border-[#997447]"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#A5A098]">
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </span>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={buildPageHref(page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={cn(
            "inline-flex h-9 w-9 items-center justify-center rounded-sm border text-sm font-medium transition-colors",
            page === currentPage
              ? "border-[#161513] bg-[#161513] text-white"
              : "border-[#D8D2C8] bg-white text-[#161513] hover:border-[#997447]"
          )}
        >
          {page}
        </Link>
      ))}

      {currentPage < totalPages ? (
        <Link
          href={buildPageHref(currentPage + 1)}
          className="inline-flex items-center gap-1 rounded-sm border border-[#D8D2C8] bg-white px-3 py-2 text-sm text-[#161513] transition-colors hover:border-[#997447]"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 text-sm text-[#A5A098]">
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
