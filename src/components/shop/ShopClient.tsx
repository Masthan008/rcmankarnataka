"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { useCatalogLoading, useCatalogProducts } from "@/context/CatalogContext";
import type { CategorySlug, Product } from "@/types/catalog";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";

type SortOption = "newest" | "price-asc" | "price-desc" | "name-asc";
type PriceBand = "all" | "under-12k" | "12k-18k" | "above-18k";
type AvailabilityFilter = "all" | "sample-available" | "sample-unavailable";
type TagFilter = "all" | "featured" | "bestseller" | "new_arrival";

interface ShopFilterPanelProps {
  products: Product[];
  selectedCategory: CategorySlug | "all";
  onSelectCategory: (cat: CategorySlug | "all") => void;
  selectedTag: TagFilter;
  onSelectTag: (tag: TagFilter) => void;
  priceBand: PriceBand;
  onSelectPriceBand: (band: PriceBand) => void;
  availability: AvailabilityFilter;
  onSelectAvailability: (avail: AvailabilityFilter) => void;
  activeFilterCount: number;
  onResetFilters: () => void;
}

function ShopFilterPanel({
  products,
  selectedCategory,
  onSelectCategory,
  selectedTag,
  onSelectTag,
  priceBand,
  onSelectPriceBand,
  availability,
  onSelectAvailability,
  activeFilterCount,
  onResetFilters,
}: ShopFilterPanelProps) {
  return (
    <div className="flex flex-col gap-7">
      <div>
        <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#929292] mb-3">
          Category
        </h3>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`text-left px-3 py-2 text-xs font-[family-name:var(--font-space-grotesk)] font-semibold uppercase tracking-[0.1em] border transition-colors cursor-pointer ${
              selectedCategory === "all"
                ? "bg-[#111111] text-white border-[#111111]"
                : "bg-white text-[#111111] border-[#111111]/12 hover:border-[#111111]"
            }`}
          >
            All Categories ({products.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.slug).length;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`text-left px-3 py-2 text-xs font-[family-name:var(--font-space-grotesk)] font-semibold uppercase tracking-[0.08em] border transition-colors flex items-center justify-between cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-[#E52B20] text-white border-[#E52B20]"
                    : "bg-white text-[#111111] border-[#111111]/12 hover:border-[#111111]"
                }`}
              >
                <span>{cat.shortTitle}</span>
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] opacity-75">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#929292] mb-3">
          Tag
        </h3>
        <div className="flex flex-col gap-1.5">
          {(
            [
              { id: "all", label: "All Tags" },
              { id: "featured", label: "Featured" },
              { id: "bestseller", label: "Bestseller" },
              { id: "new_arrival", label: "New Arrival" },
            ] as const
          ).map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => onSelectTag(tag.id)}
              className={`text-left px-3 py-2 text-xs font-[family-name:var(--font-ibm-plex-mono)] border transition-colors cursor-pointer ${
                selectedTag === tag.id
                  ? "bg-[#E52B20] text-white border-[#E52B20]"
                  : "bg-white text-[#111111] border-[#111111]/12 hover:border-[#111111]"
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#929292] mb-3">
          Price Range
        </h3>
        <div className="flex flex-col gap-1.5">
          {(
            [
              { id: "all", label: "All Prices" },
              { id: "under-12k", label: "Under ₹12,000" },
              { id: "12k-18k", label: "₹12,000 – ₹18,000" },
              { id: "above-18k", label: "Above ₹18,000" },
            ] as const
          ).map((band) => (
            <button
              key={band.id}
              type="button"
              onClick={() => onSelectPriceBand(band.id)}
              className={`text-left px-3 py-2 text-xs font-[family-name:var(--font-ibm-plex-mono)] border transition-colors cursor-pointer ${
                priceBand === band.id
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#111111] border-[#111111]/12 hover:border-[#111111]"
              }`}
            >
              {band.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#929292] mb-3">
          Availability
        </h3>
        <div className="flex flex-col gap-1.5">
          {(
            [
              { id: "all", label: "All Listings" },
              { id: "sample-available", label: "In Stock / Available" },
              { id: "sample-unavailable", label: "Sold Out" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectAvailability(opt.id)}
              className={`text-left px-3 py-2 text-xs font-[family-name:var(--font-ibm-plex-mono)] border transition-colors cursor-pointer ${
                availability === opt.id
                  ? "bg-[#111111] text-white border-[#111111]"
                  : "bg-white text-[#111111] border-[#111111]/12 hover:border-[#111111]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={onResetFilters}
          className="w-full py-2.5 border border-[#E52B20] text-[#E52B20] hover:bg-[#E52B20] hover:text-white font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );
}

function ShopSearchParamsSync({
  onParamsChange,
}: {
  onParamsChange: (q: string | null, cat: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q");
  const cat = searchParams.get("category");

  useEffect(() => {
    onParamsChange(q, cat);
  }, [q, cat, onParamsChange]);

  return null;
}

export function ShopClient({
  initialProducts,
}: {
  initialProducts?: Product[];
} = {}) {
  const catalogProducts = useCatalogProducts();
  const catalogLoading = useCatalogLoading();
  const products =
    !catalogLoading || !initialProducts?.length
      ? catalogProducts
      : initialProducts;

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | "all">(
    "all"
  );
  const [selectedTag, setSelectedTag] = useState<TagFilter>("all");
  const [priceBand, setPriceBand] = useState<PriceBand>("all");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const handleParamsChange = useCallback((q: string | null, cat: string | null) => {
    if (q !== null) setSearchQuery(q);
    if (cat && CATEGORIES.some((c) => c.slug === cat)) {
      setSelectedCategory(cat as CategorySlug);
    }
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedTag === "featured" && !p.isFeatured) return false;
      if (selectedTag === "bestseller" && !p.isBestseller) return false;
      if (selectedTag === "new_arrival" && !p.isNewArrival) return false;
      if (availability !== "all" && p.availability !== availability) {
        return false;
      }
      if (priceBand === "under-12k" && p.price >= 12000) return false;
      if (priceBand === "12k-18k" && (p.price < 12000 || p.price > 18000)) {
        return false;
      }
      if (priceBand === "above-18k" && p.price <= 18000) return false;

      if (q) {
        const hay =
          `${p.name} ${p.subtitle} ${p.categoryLabel} ${p.vehicleTypeLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "newest":
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [products, searchQuery, selectedCategory, selectedTag, priceBand, availability, sortBy]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedTag !== "all" ? 1 : 0) +
    (priceBand !== "all" ? 1 : 0) +
    (availability !== "all" ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedTag("all");
    setPriceBand("all");
    setAvailability("all");
    setSortBy("newest");
  };

  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      <Suspense fallback={null}>
        <ShopSearchParamsSync onParamsChange={handleParamsChange} />
      </Suspense>
      {/* Page Hero Header */}
      <section className="bg-[#111111] text-white py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-3">
              RC Man Karnataka · Complete RC Garage
            </span>
            <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] tracking-[0.02em] uppercase">
              Shop All RC Cars
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#929292] max-w-2xl leading-relaxed">
              Explore our full RC catalogue across monster trucks, desert
              buggies, drift coupes, GT track racers, rock crawlers, stunt
              rigs, construction toys, and rally cars.
            </p>
          </div>
          <div className="bg-[#1B1B1B] border border-white/15 px-4 py-3 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] shrink-0">
            Showing{" "}
            <span className="text-[#FF8500] font-semibold">
              {filteredProducts.length}
            </span>{" "}
              of {products.length} Models
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-[#111111]/12">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#929292] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search model name, category, or RC type..."
              aria-label="Search RC cars"
              className="w-full bg-white border border-[#111111]/18 focus:border-[#111111] pl-10 pr-10 py-3 text-sm focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#929292] hover:text-[#E52B20] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between md:justify-end gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 bg-white border border-[#111111]/20 px-4 py-3 text-xs font-[family-name:var(--font-space-grotesk)] font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <Filter className="w-4 h-4 text-[#E52B20]" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="bg-[#E52B20] text-white px-1.5 py-0.5 text-[10px] font-[family-name:var(--font-ibm-plex-mono)]">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#555555] hidden sm:block" />
              <label htmlFor="shop-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="shop-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-white border border-[#111111]/18 px-3.5 py-3 text-xs font-[family-name:var(--font-ibm-plex-mono)] uppercase tracking-[0.1em] focus:outline-none focus:border-[#111111] cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-28 bg-[#EFECE4] border border-[#111111]/12 p-6">
              <ShopFilterPanel
                products={products}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                selectedTag={selectedTag}
                onSelectTag={setSelectedTag}
                priceBand={priceBand}
                onSelectPriceBand={setPriceBand}
                availability={availability}
                onSelectAvailability={setAvailability}
                activeFilterCount={activeFilterCount}
                onResetFilters={resetFilters}
              />
            </div>
          </aside>

          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-[#111111]/15 p-12 text-center">
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.18em] text-[#E52B20]">
                  Zero Matches
                </p>
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase mt-2">
                  No RC Cars Match Your Filters
                </h2>
                <p className="text-sm text-[#555555] mt-2 max-w-md mx-auto">
                  Try clearing your search term or switching category and price
                  filters to view all models.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 bg-[#111111] hover:bg-[#E52B20] text-white px-6 py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#080808]/70 backdrop-blur-xs flex justify-start lg:hidden"
            onClick={() => setMobileFilterOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs bg-[#F5F2EC] h-full p-6 overflow-y-auto overscroll-contain border-r border-[#111111]/15 [scrollbar-width:thin]"
            >
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#111111]/12">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold uppercase tracking-[0.1em]">
                  Filter RC Cars
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  aria-label="Close filters"
                  className="p-1.5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ShopFilterPanel
                products={products}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                selectedTag={selectedTag}
                onSelectTag={setSelectedTag}
                priceBand={priceBand}
                onSelectPriceBand={setPriceBand}
                availability={availability}
                onSelectAvailability={setAvailability}
                activeFilterCount={activeFilterCount}
                onResetFilters={resetFilters}
              />
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="mt-8 w-full py-3.5 bg-[#111111] text-white font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
              >
                Show {filteredProducts.length} Results
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
