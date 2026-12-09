"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, SlidersHorizontal } from "lucide-react";
import type { Category, Product } from "@/types/catalog";
import { CATEGORIES } from "@/data/categories";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import { useCatalogCategories, useCatalogProducts } from "@/context/CatalogContext";

interface CollectionClientProps {
  category: Category;
  products: Product[];
}

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";
type AvailabilityFilter = "all" | "sample-available" | "sample-unavailable";

export function CollectionClient({
  category: initialCategory,
  products,
}: CollectionClientProps) {
  const catalogProducts = useCatalogProducts();
  const catalogCategories = useCatalogCategories();
  const managedCategory = catalogCategories.find((item) => item.slug === initialCategory.slug);
  const category: Category = {
    ...initialCategory,
    name: managedCategory?.name ?? initialCategory.name,
    shortTitle: managedCategory?.name ?? initialCategory.shortTitle,
    description: managedCategory?.description || initialCategory.description,
    editorialIntro: managedCategory?.description || initialCategory.editorialIntro,
    heroImage: managedCategory?.imageUrl || initialCategory.heroImage,
    cardImage: managedCategory?.imageUrl || initialCategory.cardImage,
    imageFit: managedCategory?.imageFit ?? initialCategory.imageFit,
    imagePosition: managedCategory?.imagePosition ?? initialCategory.imagePosition,
  };
  const sourceProducts = catalogProducts.length ? catalogProducts : products;
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const visibleProducts = useMemo(() => {
    const includedSlugs = new Set([category.slug]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const item of catalogCategories) {
        if (item.parentSlug && includedSlugs.has(item.parentSlug) && !includedSlugs.has(item.slug)) {
          includedSlugs.add(item.slug);
          changed = true;
        }
      }
    }
    const filtered = sourceProducts.filter((p) => includedSlugs.has(p.category)).filter((p) => {
      if (availability !== "all" && p.availability !== availability) {
        return false;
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
        case "featured":
        default:
          return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      }
    });
  }, [sourceProducts, catalogCategories, category.slug, sortBy, availability]);

  const childCollections = catalogCategories.filter((item) => item.parentSlug === category.slug);

  if (catalogCategories.length > 0 && !managedCategory) {
    return (
      <div className="grid min-h-[65vh] place-items-center bg-[#F5F2EC] px-4 pt-20 text-center">
        <div><h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl uppercase">Collection unavailable</h1><Link href="/collections" className="mt-4 inline-flex text-xs font-semibold uppercase tracking-widest text-[#E52B20]">Browse collections</Link></div>
      </div>
    );
  }

  const otherCategories = CATEGORIES.filter((c) => c.slug !== category.slug);

  const renderHero = () => {
    switch (category.layoutVariant) {
      case "split-brutal":
        return (
          <section className="bg-[#111111] text-white border-b-4 border-[#E52B20]">
            <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 px-4 sm:px-8 lg:px-12 py-14 lg:py-20 flex flex-col justify-between">
                <div>
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500]">
                    {category.accentLabel}
                  </span>
                  <h1 className="mt-3 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.9] uppercase">
                    {category.name}
                  </h1>
                  <p className="mt-4 text-base text-[#F5F2EC]/85 leading-relaxed">
                    {category.editorialIntro}
                  </p>
                </div>
                <div className="mt-8 pt-6 border-t border-white/15 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] text-[#929292]">
                  Terrain: <span className="text-white">{category.terrainFocus}</span>
                </div>
              </div>
              <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[460px] bg-[#080808]">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  style={{ objectFit: category.imageFit ?? "cover", objectPosition: category.imagePosition ?? "center" }}
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
              </div>
            </div>
          </section>
        );

      case "panoramic-dust":
        return (
          <section className="relative bg-[#080808] text-white min-h-[460px] sm:min-h-[520px] flex items-end overflow-hidden">
            <Image
              src={category.heroImage}
              alt={category.name}
              fill
              priority
              className="object-cover opacity-80"
              style={{ objectFit: category.imageFit ?? "cover", objectPosition: category.imagePosition ?? "center" }}
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/45 to-transparent" />
            <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-16">
              <div className="max-w-2xl bg-[#111111]/88 backdrop-blur-xs border-l-4 border-[#FF8500] p-6 sm:p-8">
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500]">
                  {category.accentLabel}
                </span>
                <h1 className="mt-2 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-6xl leading-[0.92] uppercase">
                  {category.name}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-[#F5F2EC]/85 leading-relaxed">
                  {category.editorialIntro}
                </p>
              </div>
            </div>
          </section>
        );

      case "asphalt-noir":
        return (
          <section className="bg-[#080808] text-white py-14 sm:py-20 border-b border-white/10">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 relative aspect-[16/10] border border-white/15 overflow-hidden">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </div>
              <div className="lg:col-span-5">
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20]">
                  {category.accentLabel}
                </span>
                <h1 className="mt-3 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] uppercase">
                  {category.name}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#929292] leading-relaxed">
                  {category.editorialIntro}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 pt-6 border-t border-white/12 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase">
                  <div>
                    <span className="text-[#929292] block">Primary Focus</span>
                    <span className="text-white">{category.tagline}</span>
                  </div>
                  <div>
                    <span className="text-[#929292] block">Surface</span>
                    <span className="text-[#FF8500]">{category.terrainFocus}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case "apex-telemetry":
        return (
          <section className="bg-white text-[#111111] py-14 sm:py-20 border-b border-[#111111]/12">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-8">
                <div className="lg:col-span-7">
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20]">
                    {category.accentLabel}
                  </span>
                  <h1 className="mt-2 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.9] uppercase">
                    {category.name}
                  </h1>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
                    {category.editorialIntro}
                  </p>
                </div>
              </div>
              <div className="relative aspect-[21/9] min-h-[240px] border border-[#111111]/15 overflow-hidden">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="100vw"
                />
                <div className="absolute top-4 right-4 bg-[#111111] text-white px-3 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em]">
                  Circuit &amp; On-Road Division
                </div>
              </div>
            </div>
          </section>
        );

      case "rock-monolith":
        return (
          <section className="bg-[#F5F2EC] text-[#111111] py-14 sm:py-20 border-b border-[#111111]/12">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20]">
                  {category.accentLabel}
                </span>
                <h1 className="mt-3 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] uppercase">
                  {category.name}
                </h1>
                <p className="mt-4 text-base text-[#333333] leading-relaxed max-w-xl">
                  {category.editorialIntro}
                </p>
                <div className="mt-6 inline-block bg-white border border-[#111111]/15 px-4 py-2.5 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em]">
                  Terrain: {category.terrainFocus}
                </div>
              </div>
              <div className="lg:col-span-6 order-1 lg:order-2 relative aspect-[4/3] border-2 border-[#111111] overflow-hidden shadow-[10px_10px_0_#111111]">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </section>
        );

      case "industrial-earth":
        return (
          <section className="bg-[#111111] text-white py-14 sm:py-20 border-b-4 border-[#FF8500]">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6">
                <span className="inline-block bg-[#FF8500] text-[#111111] px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] font-semibold uppercase tracking-[0.18em]">
                  {category.accentLabel}
                </span>
                <h1 className="mt-4 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.9] uppercase">
                  {category.name}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#F5F2EC]/85 leading-relaxed max-w-xl">
                  {category.editorialIntro}
                </p>
                <div className="mt-6 pt-5 border-t border-white/15 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] text-[#929292]">
                  Site Focus: <span className="text-[#FF8500]">{category.terrainFocus}</span>
                </div>
              </div>
              <div className="lg:col-span-6 relative aspect-[4/3] border-2 border-[#FF8500]/60 overflow-hidden bg-[#181818]">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </section>
        );

      case "rally-gravel":
        return (
          <section className="bg-[#F5F2EC] text-[#111111] py-14 sm:py-20 border-b border-[#111111]/12">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 relative aspect-[16/10] border border-[#111111] overflow-hidden shadow-[8px_8px_0_#E52B20]">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </div>
              <div className="lg:col-span-5">
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20]">
                  {category.accentLabel}
                </span>
                <h1 className="mt-3 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] uppercase">
                  {category.name}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#444444] leading-relaxed">
                  {category.editorialIntro}
                </p>
                <div className="mt-6 bg-white border border-[#111111]/15 px-4 py-3 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.12em]">
                  Surface: <span className="text-[#E52B20]">{category.terrainFocus}</span>
                </div>
              </div>
            </div>
          </section>
        );

      case "kinetic-angle":
      default:
        return (
          <section className="relative bg-[#111111] text-white py-14 sm:py-20 overflow-hidden border-b border-white/10">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-[#E52B20]/18 -skew-x-12 translate-x-16 pointer-events-none" />
            <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <span className="inline-block bg-[#FF8500] text-[#111111] px-2.5 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] font-semibold uppercase tracking-[0.16em]">
                  {category.accentLabel}
                </span>
                <h1 className="mt-4 font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.9] uppercase">
                  {category.name}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-[#F5F2EC]/80 leading-relaxed">
                  {category.editorialIntro}
                </p>
              </div>
              <div className="lg:col-span-7 relative aspect-[16/10] border border-white/20 overflow-hidden">
                <Image
                  src={category.heroImage}
                  alt={category.name}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                />
              </div>
            </div>
          </section>
        );
    }
  };

  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      {/* Breadcrumb Strip */}
      <div className="bg-white border-b border-[#111111]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-3 flex items-center justify-between text-xs font-[family-name:var(--font-ibm-plex-mono)] uppercase tracking-[0.12em]">
          <div className="flex items-center gap-2 text-[#555555]">
            <Link href="/" className="hover:text-[#E52B20]">
              Home
            </Link>
            <span>/</span>
            <Link href="/collections" className="hover:text-[#E52B20]">
              Collections
            </Link>
            <span>/</span>
            <span className="text-[#111111] font-semibold">
              {category.shortTitle}
            </span>
          </div>
          <Link
            href="/shop"
            className="hidden sm:inline-flex items-center gap-1.5 text-[#E52B20] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Models</span>
          </Link>
        </div>
      </div>

      {renderHero()}

      {childCollections.length > 0 && (
        <section className="border-b border-black/10 bg-white">
          <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-12">
            <h2 className="mb-4 font-[family-name:var(--font-space-grotesk)] text-lg font-bold uppercase">Explore collections</h2>
            <div className="flex flex-wrap gap-2">
              {childCollections.map((child) => (
                <Link key={child.slug} href={`/collections/${child.slug}`} className="inline-flex items-center gap-2 border border-black/15 px-4 py-3 text-xs font-semibold uppercase tracking-wider hover:border-[#E52B20] hover:text-[#E52B20]">
                  {child.name}<ArrowRight className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Controls & Collection Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#111111]/12">
          <div>
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] text-[#555555]">
              {visibleProducts.length}{" "}
              {visibleProducts.length === 1 ? "Model" : "Models"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
              <select
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as AvailabilityFilter)
                }
                aria-label="Filter by availability"
                className="bg-white border border-[#111111]/18 px-3 py-2.5 text-xs font-[family-name:var(--font-ibm-plex-mono)] uppercase tracking-[0.08em] focus:outline-none cursor-pointer"
              >
                <option value="all">Availability: All</option>
                <option value="sample-available">In Stock / Available</option>
                <option value="sample-unavailable">Sold Out</option>
              </select>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#555555]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort collection products"
                className="bg-white border border-[#111111]/18 px-3 py-2.5 text-xs font-[family-name:var(--font-ibm-plex-mono)] uppercase tracking-[0.08em] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="mt-8 bg-white border border-[#111111]/15 p-10 text-center">
            <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold uppercase">
              No models match the selected availability filter
            </p>
            <button
              type="button"
              onClick={() => setAvailability("all")}
              className="mt-4 bg-[#111111] text-white px-5 py-2.5 text-xs font-[family-name:var(--font-space-grotesk)] uppercase tracking-[0.14em] cursor-pointer"
            >
              Show All in {category.shortTitle}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}

        {/* Explore Other Collections */}
        <div className="mt-20 pt-12 border-t border-[#111111]/15">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase tracking-tight mb-6">
            Explore Other Disciplines
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {otherCategories.map((other) => (
              <Link
                key={other.slug}
                href={`/collections/${other.slug}`}
                className="group bg-white border border-[#111111]/12 hover:border-[#111111] p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#E52B20]">
                  {other.accentLabel.split("/")[0]}
                </span>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase group-hover:text-[#E52B20] transition-colors">
                    {other.shortTitle}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#929292] group-hover:text-[#E52B20]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
