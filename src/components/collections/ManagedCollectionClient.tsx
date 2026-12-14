"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useCatalogCategories, useCatalogLoading, useCatalogProducts } from "@/context/CatalogContext";
import type { CatalogCategory, Product } from "@/types/catalog";

export function ManagedCollectionClient({
  slug,
  initialCategories = [],
  initialProducts = [],
}: {
  slug: string;
  initialCategories?: CatalogCategory[];
  initialProducts?: Product[];
}) {
  const catalogCategories = useCatalogCategories();
  const catalogProducts = useCatalogProducts();
  const loading = useCatalogLoading();
  const categories =
    !loading || initialCategories.length === 0 ? catalogCategories : initialCategories;
  const products =
    !loading || initialProducts.length === 0 ? catalogProducts : initialProducts;
  const category = categories.find((item) => item.slug === slug);

  if (!category && loading) {
    return <main className="grid min-h-[65vh] place-items-center bg-[#F5F2EC] pt-20 text-xs uppercase tracking-widest text-black/50">Loading collection…</main>;
  }
  if (!category) {
    return <main className="grid min-h-[65vh] place-items-center bg-[#F5F2EC] pt-20"><div className="text-center"><h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl uppercase">Collection unavailable</h1><Link href="/collections" className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase text-[#E52B20]">Browse collections <ArrowRight className="h-4 w-4" /></Link></div></main>;
  }

  const directChildren = categories.filter((item) => item.parentSlug === category.slug);
  const includedSlugs = new Set([category.slug]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const item of categories) {
      if (item.parentSlug && includedSlugs.has(item.parentSlug) && !includedSlugs.has(item.slug)) {
        includedSlugs.add(item.slug);
        changed = true;
      }
    }
  }
  const visibleProducts = products.filter((product) => includedSlugs.has(product.category));
  const parent = categories.find((item) => item.slug === category.parentSlug);
  const image = category.imageUrl || "/images/editorial/banner.jpg";

  return (
    <main className="min-h-screen bg-[#F5F2EC] pt-20 text-[#111111]">
      <section className="relative flex min-h-[42vh] items-end overflow-hidden bg-[#080808] text-white sm:min-h-[52vh]">
        <Image src={image} alt={category.name} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/50 to-black/15" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-10 pt-24 sm:px-8 sm:pb-14 lg:px-12">
          <Link href={parent ? `/collections/${parent.slug}` : "/collections"} className="mb-7 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/75 hover:text-[#FF8500]">
            <ArrowLeft className="h-4 w-4" /> {parent?.name ?? "All collections"}
          </Link>
          <p className="mb-3 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[#FF8500]">{category.nodeType}</p>
          <h1 className="font-[family-name:var(--font-bebas-neue)] text-6xl uppercase leading-[0.9] sm:text-8xl">{category.name}</h1>
          {category.description && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">{category.description}</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        {directChildren.length > 0 && (
          <div className="mb-12">
            <div className="mb-5 flex items-end justify-between gap-4"><h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase">Explore {category.nodeType === "category" ? "collections" : "subcollections"}</h2><span className="text-xs text-black/50">{directChildren.length} sections</span></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {directChildren.map((child) => (
                <Link key={child.slug} href={`/collections/${child.slug}`} className="group relative flex min-h-48 items-end overflow-hidden bg-[#111111] text-white">
                  {child.imageUrl && <Image src={child.imageUrl} alt={child.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectFit: child.imageFit, objectPosition: child.imagePosition }} />}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/5" />
                  <div className="relative z-10 flex w-full items-end justify-between gap-4 p-5"><span><span className="block text-[9px] uppercase tracking-widest text-[#FF8500]">{child.nodeType}</span><span className="mt-1 block font-[family-name:var(--font-bebas-neue)] text-3xl uppercase">{child.name}</span></span><ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" /></div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 flex items-end justify-between gap-4 border-b border-black/10 pb-4">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase">Products</h2>
          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase text-black/50">{visibleProducts.length} models</span>
        </div>
        {visibleProducts.length ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <p className="border border-black/10 bg-white p-10 text-center text-sm text-black/55">No published products are assigned to this collection yet.</p>}
      </section>
    </main>
  );
}
