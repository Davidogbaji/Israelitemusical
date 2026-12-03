"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import {
  COMMON_BRANDS,
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
  SORT_OPTIONS,
} from "@/lib/config/categories";
import { cn } from "@/lib/utils/cn";

interface ProductFiltersProps {
  availableBrands: string[];
  totalCount: number;
}

export function ProductFilters({
  availableBrands,
  totalCount,
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const currentQuery = searchParams.get("q") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";
  const currentCondition = searchParams.get("condition") ?? "";
  const currentAvailability = searchParams.get("availability") ?? "all";
  const currentMinPrice = searchParams.get("minPrice") ?? "";
  const currentMaxPrice = searchParams.get("maxPrice") ?? "";
  const currentSort = searchParams.get("sort") ?? "featured";

  const [searchInput, setSearchInput] = useState(currentQuery);
  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice);

  // Combine dynamically detected brands from Supabase with well-known brands without duplicates
  const brandOptions = Array.from(
    new Map(
      [...availableBrands, ...COMMON_BRANDS].map((b) => [b.toLowerCase(), b])
    ).values()
  ).sort((a, b) => a.localeCompare(b));

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "" || value === "all") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    }

    // Reset to page 1 whenever filters or search change
    next.delete("page");

    startTransition(() => {
      const qs = next.toString();
      router.push(qs ? `/shop?${qs}` : "/shop");
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ q: searchInput.trim() || null });
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minPriceInput.trim() || null,
      maxPrice: maxPriceInput.trim() || null,
    });
  };

  const handleResetAll = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    startTransition(() => {
      router.push("/shop");
    });
  };

  const hasActiveFilters = Boolean(
    currentQuery ||
      currentCategory ||
      currentBrand ||
      currentCondition ||
      (currentAvailability && currentAvailability !== "all") ||
      currentMinPrice ||
      currentMaxPrice
  );

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]">
          Category
        </h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={cn(
              "flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm transition-colors",
              !currentCategory
                ? "bg-[#161513] font-medium text-white"
                : "text-[#66625C] hover:bg-[#F2EFE9] hover:text-[#161513]"
            )}
          >
            <span>All Categories</span>
          </button>
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => updateParams({ category: category.value })}
              className={cn(
                "flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm transition-colors",
                currentCategory === category.value
                  ? "bg-[#161513] font-medium text-white"
                  : "text-[#66625C] hover:bg-[#F2EFE9] hover:text-[#161513]"
              )}
            >
              <span>{category.homepageTitle}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Brand Filter */}
      <div className="border-t border-[#E5E0D8] pt-5">
        <label
          htmlFor="brand-filter"
          className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]"
        >
          Brand
        </label>
        <select
          id="brand-filter"
          value={currentBrand}
          onChange={(e) => updateParams({ brand: e.target.value || null })}
          className="mt-2.5 w-full rounded-sm border border-[#D8D2C8] bg-white px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:outline-none"
        >
          <option value="">All Brands</option>
          {brandOptions.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* Condition Filter */}
      <div className="border-t border-[#E5E0D8] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]">
          Condition
        </h3>
        <div className="mt-2.5 space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#161513]">
            <input
              type="radio"
              name="condition"
              checked={!currentCondition}
              onChange={() => updateParams({ condition: null })}
              className="accent-[#997447]"
            />
            <span>All Conditions</span>
          </label>
          {PRODUCT_CONDITIONS.map((condition) => (
            <label
              key={condition}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-[#161513]"
            >
              <input
                type="radio"
                name="condition"
                checked={currentCondition === condition}
                onChange={() => updateParams({ condition })}
                className="accent-[#997447]"
              />
              <span>{condition}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability Filter & In-Stock Toggle */}
      <div className="border-t border-[#E5E0D8] pt-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]">
          Availability
        </h3>

        <label className="mt-3 flex cursor-pointer items-center justify-between rounded-sm border border-[#E5E0D8] bg-[#FAF8F5] px-3 py-2 text-sm font-medium text-[#161513]">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={currentAvailability === "in_stock"}
            onChange={(e) =>
              updateParams({
                availability: e.target.checked ? "in_stock" : null,
              })
            }
            className="h-4 w-4 accent-[#997447]"
          />
        </label>

        <select
          aria-label="Availability status"
          value={currentAvailability}
          onChange={(e) =>
            updateParams({
              availability: e.target.value === "all" ? null : e.target.value,
            })
          }
          className="mt-2.5 w-full rounded-sm border border-[#D8D2C8] bg-white px-3 py-2 text-sm text-[#161513] focus:border-[#997447] focus:outline-none"
        >
          <option value="all">All Availability</option>
          <option value="in_stock">In Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Price Range (NGN) */}
      <form
        onSubmit={handlePriceApply}
        className="border-t border-[#E5E0D8] pt-5"
      >
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]">
          Price Range (₦)
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price in Naira
            </label>
            <input
              id="min-price"
              type="number"
              min="0"
              step="1000"
              placeholder="Min ₦"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              className="w-full rounded-sm border border-[#D8D2C8] bg-white px-2.5 py-2 text-sm text-[#161513] placeholder:text-[#8A867E] focus:border-[#997447] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price in Naira
            </label>
            <input
              id="max-price"
              type="number"
              min="0"
              step="1000"
              placeholder="Max ₦"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              className="w-full rounded-sm border border-[#D8D2C8] bg-white px-2.5 py-2 text-sm text-[#161513] placeholder:text-[#8A867E] focus:border-[#997447] focus:outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="mt-2.5 w-full rounded-sm border border-[#161513] bg-white px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#161513] transition-colors hover:bg-[#161513] hover:text-white"
        >
          Apply Price Filter
        </button>
      </form>

      {hasActiveFilters && (
        <div className="border-t border-[#E5E0D8] pt-5">
          <button
            type="button"
            onClick={handleResetAll}
            className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold uppercase tracking-wider text-[#161513] transition-colors hover:border-[#997447]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear All Filters</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Search & Sort Toolbar */}
      <div className="flex flex-col gap-3 rounded-sm border border-[#E5E0D8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-1 items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A867E]" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search guitars, Yamaha, mixers, microphones..."
              aria-label="Search musical instruments"
              className="w-full rounded-sm border border-[#D8D2C8] bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-sm text-[#161513] placeholder:text-[#8A867E] focus:border-[#997447] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-sm bg-[#161513] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#997447] disabled:opacity-60"
          >
            Search
          </button>
        </form>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-sm border border-[#D8D2C8] bg-white px-3.5 py-2.5 text-sm font-medium text-[#161513] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="sort-select"
              className="hidden text-xs font-medium uppercase tracking-wider text-[#66625C] sm:inline"
            >
              Sort:
            </label>
            <select
              id="sort-select"
              value={currentSort}
              onChange={(e) =>
                updateParams({
                  sort: e.target.value === "featured" ? null : e.target.value,
                })
              }
              className="rounded-sm border border-[#D8D2C8] bg-white px-3 py-2.5 text-sm text-[#161513] focus:border-[#997447] focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Result Count + Active Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#66625C]">
        <p>
          {isPending ? (
            <span>Updating catalog...</span>
          ) : (
            <span>
              Showing <strong className="text-[#161513]">{totalCount}</strong>{" "}
              {totalCount === 1 ? "instrument" : "instruments"}
            </span>
          )}
        </p>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2">
            {currentQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  updateParams({ q: null });
                }}
                className="inline-flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs text-[#161513]"
              >
                <span>Search: &ldquo;{currentQuery}&rdquo;</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {currentCategory && (
              <button
                type="button"
                onClick={() => updateParams({ category: null })}
                className="inline-flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs text-[#161513]"
              >
                <span>{currentCategory}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {currentBrand && (
              <button
                type="button"
                onClick={() => updateParams({ brand: null })}
                className="inline-flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs text-[#161513]"
              >
                <span>Brand: {currentBrand}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {currentCondition && (
              <button
                type="button"
                onClick={() => updateParams({ condition: null })}
                className="inline-flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs text-[#161513]"
              >
                <span>{currentCondition}</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="rounded-sm border border-[#E5E0D8] bg-white p-5 lg:hidden">
          <div className="mb-4 flex items-center justify-between border-b border-[#E5E0D8] pb-3">
            <span className="text-sm font-semibold text-[#161513]">
              Filter Catalog
            </span>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="text-[#66625C] hover:text-[#161513]"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {filterPanelContent}
        </div>
      )}

      {/* Desktop Sidebar Exported via Portal-free layout helper */}
      <div className="hidden lg:block">
        <div className="rounded-sm border border-[#E5E0D8] bg-white p-5">
          {filterPanelContent}
        </div>
      </div>
    </div>
  );
}
