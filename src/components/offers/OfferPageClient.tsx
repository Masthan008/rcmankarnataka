"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useCatalogLoading, useCatalogOffers, useCatalogProducts } from "@/context/CatalogContext";

export function OfferPageClient({ slug }: { slug: string }) {
  const offers = useCatalogOffers();
  const products = useCatalogProducts();
  const loading = useCatalogLoading();
  const offer = offers.find((item) => item.slug === slug);
  const offerProducts = offer
    ? offer.productIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product) => product !== undefined)
    : [];

  if (!offer && loading) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#F5F2EC] px-4 pt-20">
        <p className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-widest text-black/55">
          Loading offer…
        </p>
      </main>
    );
  }

  if (!offer) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#F5F2EC] px-4 pt-20">
        <div className="max-w-lg text-center">
          <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl uppercase">Offer unavailable</h1>
          <p className="mt-3 text-sm text-black/60">This offer may have ended or the link may have changed.</p>
          <Link href="/shop" className="mt-6 inline-flex items-center gap-2 bg-[#111111] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-white hover:bg-[#E52B20]">
            Browse the shop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F2EC] pt-20 text-[#111111]">
      <section className="relative flex min-h-[52vh] items-end overflow-hidden bg-[#080808] text-white sm:min-h-[62vh]">
        <Image src={offer.imageUrl} alt={offer.title} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/15" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-10 pt-24 sm:px-8 sm:pb-14 lg:px-12">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/80 hover:text-[#FF8500]">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <p className="mb-3 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.22em] text-[#FF8500]">
            RC Man Karnataka Offer
          </p>
          <h1 className="max-w-4xl font-[family-name:var(--font-bebas-neue)] text-6xl uppercase leading-[0.9] sm:text-8xl">
            {offer.title}
          </h1>
          {offer.subtitle && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">{offer.subtitle}</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#E52B20]">Offer lineup</p>
            <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase sm:text-3xl">
              Products in this offer
            </h2>
          </div>
          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-wider text-black/50">
            {offerProducts.length} {offerProducts.length === 1 ? "model" : "models"}
          </span>
        </div>

        {offerProducts.length === 0 ? (
          <div className="border border-black/10 bg-white p-10 text-center">
            <p className="font-semibold">There are no available products in this offer right now.</p>
            <Link href="/shop" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E52B20] hover:text-[#111111]">
              View all products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {offerProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>
    </main>
  );
}
