"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { useCatalogLoading, useCatalogOffers, useCatalogProducts } from "@/context/CatalogContext";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { isProductSoldOut } from "@/lib/catalog-shared";
import type { Offer, Product } from "@/types/catalog";

export function OfferPageClient({
  slug,
  initialOffer = null,
  initialProducts = [],
}: {
  slug: string;
  initialOffer?: Offer | null;
  initialProducts?: Product[];
}) {
  const offers = useCatalogOffers();
  const catalogProducts = useCatalogProducts();
  const loading = useCatalogLoading();
  const { addOfferBundle } = useCart();
  const [selection, setSelection] = useState<{ offerId: string; productIds: string[] }>({ offerId: "", productIds: [] });
  const matchedOffer = offers.find((item) => item.slug === slug);
  const offer = matchedOffer ?? (loading ? initialOffer : undefined);
  const products =
    !loading || initialProducts.length === 0 ? catalogProducts : initialProducts;
  const selectedIds = selection.offerId === offer?.id ? selection.productIds : [];
  const updateSelectedIds = (update: (current: string[]) => string[]) => {
    setSelection((current) => ({
      offerId: offer?.id ?? "",
      productIds: update(current.offerId === offer?.id ? current.productIds : []),
    }));
  };
  const offerProducts = offer
    ? offer.productIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product) => product !== undefined)
    : [];
  const availableProducts = offerProducts.filter((product) => !isProductSoldOut(product));
  const selectedProducts = availableProducts.filter((product) => selectedIds.includes(product.id));
  const selectedValue = selectedProducts.reduce((sum, product) => sum + product.price, 0);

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
      <section className="bg-[#080808] px-4 py-6 sm:px-8 sm:py-8 lg:px-12 border-b border-white/10">
        <div className="mx-auto max-w-[1440px]">
          <div className="max-w-xl overflow-hidden border border-white/15 bg-[#080808] shadow-[0_18px_45px_rgba(0,0,0,0.5)]">
            <Image
              src={offer.imageUrl}
              alt={offer.title}
              width={1536}
              height={1024}
              priority
              sizes="(max-width: 640px) 100vw, 576px"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-[#111111]/10">
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8 lg:px-12">
          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#555555] hover:text-[#E52B20]"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
          <p className="mb-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E52B20]">
            RC Man Karnataka Offer
          </p>
          <h1 className="max-w-4xl font-[family-name:var(--font-bebas-neue)] text-4xl uppercase leading-[0.95] text-[#111111] sm:text-6xl">
            {offer.title}
          </h1>
          {offer.subtitle && (
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4A4A4A] sm:text-base">
              {offer.subtitle}
            </p>
          )}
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

        {offer.offerKind === "fixed_bundle" ? (
          <>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border border-[#111111]/10 bg-white p-4 sm:p-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E52B20]">Pick your bundle</p>
                <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold">
                  Choose {offer.requiredQuantity} products for {formatINR(offer.bundlePrice ?? 0)}
                </p>
              </div>
              <span aria-live="polite" className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-wider text-black/55">
                Selected {selectedProducts.length} / {offer.requiredQuantity}
              </span>
            </div>

            {availableProducts.length === 0 ? (
              <div className="border border-black/10 bg-white p-10 text-center">
                <p className="font-semibold">No in-stock products are available in this offer right now.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {availableProducts.map((product) => {
                  const selected = selectedIds.includes(product.id);
                  const selectionFull = selectedIds.length >= offer.requiredQuantity;
                  return (
                    <article key={product.id} className={`overflow-hidden border bg-white transition-colors ${selected ? "border-[#E52B20] ring-1 ring-[#E52B20]" : "border-black/10"}`}>
                      <div className="relative aspect-[4/3] bg-[#ECE8DF]">
                        {product.images[0] && <Image src={product.images[0]} alt={product.name} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />}
                        {selected && <span className="absolute left-3 top-3 inline-flex items-center gap-1 bg-[#E52B20] px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-white"><Check className="h-3 w-3" /> Selected</span>}
                      </div>
                      <div className="p-4">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#E52B20]">{product.categoryLabel}</p>
                        <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] font-bold uppercase">{product.name}</h3>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm font-semibold">{formatINR(product.price)}</span>
                          <button
                            type="button"
                            disabled={!selected && selectionFull}
                            onClick={() => updateSelectedIds((current) => selected ? current.filter((id) => id !== product.id) : [...current, product.id])}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white disabled:cursor-not-allowed disabled:opacity-40 ${selected ? "bg-[#111111] hover:bg-[#E52B20]" : "bg-[#E52B20] hover:bg-[#111111]"}`}
                          >
                            {selected ? "Remove" : "Add to bundle"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-4 border border-black/10 bg-[#111111] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/55">Selected items value {formatINR(selectedValue)}</p>
                <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase">
                  Bundle total <span className="ml-2 text-[#FF8500]">{formatINR(offer.bundlePrice ?? 0)}</span>
                </p>
              </div>
              <button
                type="button"
                disabled={selectedProducts.length !== offer.requiredQuantity}
                onClick={() => {
                  if (addOfferBundle(offer, selectedProducts)) setSelection({ offerId: offer.id, productIds: [] });
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#E52B20] px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white hover:bg-[#FF8500] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingBag className="h-4 w-4" /> Add bundle to cart
              </button>
            </div>
          </>
        ) : offerProducts.length === 0 ? (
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
