"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryCount } from "@/components/collections/CategoryCount";
import { CATEGORIES } from "@/data/categories";
import { useCatalogCategories } from "@/context/CatalogContext";
import type { CatalogCategory } from "@/types/catalog";

export function CollectionsOverviewClient() {
  const catalogCategories = useCatalogCategories();
  const roots: CatalogCategory[] = catalogCategories.length
    ? catalogCategories.filter((category) => category.nodeType === "category")
    : CATEGORIES.map((category) => ({
        slug: category.slug,
        name: category.name,
        parentSlug: null,
        nodeType: "category" as const,
        description: category.editorialIntro,
        imageUrl: category.cardImage,
        isActive: true,
        sortOrder: 0,
      }));

  return (
    <div className="min-h-screen bg-[#F5F2EC] pt-20 text-[#111111]">
      <section className="border-b border-white/10 bg-[#111111] py-16 text-white sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <span className="mb-3 block font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500]">Browse the catalogue</span>
          <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl uppercase leading-[0.9] sm:text-7xl lg:text-8xl">Discover Collections</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">Explore product categories, collections, and their subcollections.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
        {roots.length === 0 ? (
          <p className="border border-black/10 bg-white p-10 text-center text-sm text-black/55">No collections are available yet.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {roots.map((category) => {
              const legacy = CATEGORIES.find((item) => item.slug === category.slug);
              const children = catalogCategories.filter((item) => item.parentSlug === category.slug);
              const image = category.imageUrl || legacy?.cardImage || "/images/editorial/banner.jpg";
              return (
                <article key={category.slug} className="group overflow-hidden border border-black/10 bg-white">
                  <Link href={`/collections/${category.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-[#111111]">
                    <Image src={image} alt={category.name} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectFit: category.imageFit, objectPosition: category.imagePosition }} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <span className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                      <span className="font-[family-name:var(--font-bebas-neue)] text-4xl uppercase sm:text-5xl">{category.name}</span>
                      <span className="pb-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-wider"><CategoryCount slug={category.slug} /></span>
                    </span>
                  </Link>
                  <div className="p-5 sm:p-6">
                    <p className="text-sm leading-relaxed text-black/60">{category.description || legacy?.editorialIntro || `Explore ${category.name}.`}</p>
                    {children.length > 0 && (
                      <div className="mt-5 flex flex-wrap gap-2 border-t border-black/10 pt-4">
                        {children.map((child) => (
                          <Link key={child.slug} href={`/collections/${child.slug}`} className="inline-flex items-center gap-1.5 border border-black/15 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider hover:border-[#E52B20] hover:text-[#E52B20]">
                            {child.name}<ArrowRight className="h-3 w-3" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
