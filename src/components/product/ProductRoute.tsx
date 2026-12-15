"use client";

import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { useCatalogLoading, useCatalogProducts } from "@/context/CatalogContext";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import type { Product, ProductReview } from "@/types/catalog";

export function ProductRoute({
  slug,
  initialProduct = null,
  initialRelatedProducts = [],
  initialReviews = [],
}: {
  slug: string;
  initialProduct?: Product | null;
  initialRelatedProducts?: Product[];
  initialReviews?: ProductReview[];
}) {
  const catalogProducts = useCatalogProducts();
  const loading = useCatalogLoading();
  const matchedProduct = catalogProducts.find((item) => item.slug === slug);
  const product = matchedProduct ?? (loading ? initialProduct : null);

  if (loading && !product) {
    return <div className="grid min-h-[70vh] place-items-center bg-[#F5F2EC]"><LoaderCircle className="h-7 w-7 animate-spin text-[#E52B20]" aria-label="Loading product" /></div>;
  }

  if (!product) {
    return <div className="grid min-h-[70vh] place-items-center bg-[#F5F2EC] px-4 text-center"><div><p className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-widest text-[#E52B20]">Model not found</p><h1 className="mt-2 text-3xl font-bold">This model is unavailable.</h1><Link href="/shop" className="mt-5 inline-flex bg-[#111111] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">Browse RC cars</Link></div></div>;
  }

  const clientRelated = catalogProducts
    .filter((item) => item.category === product.category && item.slug !== product.slug)
    .slice(0, 4);
  const relatedProducts =
    !loading || clientRelated.length > 0 ? clientRelated : initialRelatedProducts;
  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      initialReviews={initialReviews}
    />
  );
}
