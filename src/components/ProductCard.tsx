"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, ShoppingBag, ArrowUpRight, Play } from "lucide-react";
import type { Product } from "@/types/catalog";
import { AnimatedPrice } from "@/components/AnimatedPrice";
import { formatINR } from "@/lib/format";
import { getProductTagLabel, isProductSoldOut } from "@/lib/catalog-shared";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  variant?: "light" | "dark";
}

export function ProductCard({
  product,
  onQuickView,
  variant = "light",
}: ProductCardProps) {
  const { addItem } = useCart();
  const isSoldOut = isProductSoldOut(product);
  const isDark = variant === "dark";
  const tagLabel = getProductTagLabel(product);

  return (
    <article
      className={`group flex flex-col border transition-colors duration-300 ${
        isDark
          ? "bg-[#111111] border-white/12 hover:border-white/35 text-white"
          : "bg-white border-[#111111]/12 hover:border-[#111111]/45 text-[#111111]"
      }`}
    >
      {/* Image Frame — completely blanked with SOLD OUT when sold out */}
      <div className="relative aspect-[4/3] bg-[#ECE8DF] overflow-hidden">
        {isSoldOut ? (
          <Link
            href={`/product/${product.slug}`}
            aria-label={`${product.name} — Sold Out`}
            className="flex h-full w-full flex-col items-center justify-center bg-[#0D0D0D] text-center p-4"
          >
            <span className="border-2 border-[#E52B20] bg-[#E52B20]/15 px-4 py-1.5 font-[family-name:var(--font-bebas-neue)] text-3xl tracking-[0.14em] text-white uppercase">
              Sold Out
            </span>
            <span className="mt-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#929292]">
              Restocking Soon
            </span>
          </Link>
        ) : (
          <Link
            href={`/product/${product.slug}`}
            className="block w-full h-full relative"
            aria-label={`View ${product.name}`}
          >
            <Image
              src={product.images[0] ?? "/images/products/titan-monster-truck.jpg"}
              alt={product.name}
              fill
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              style={{ objectFit: product.imageFit ?? "cover", objectPosition: product.imagePosition ?? "center" }}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          </Link>
        )}

        {/* Top Badges: Availability/Sold Out + Active Tag */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-start justify-between gap-2 pointer-events-none">
          <span
            className={`px-2 py-0.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em] ${
              isSoldOut
                ? "bg-[#E52B20] text-white font-semibold"
                : "bg-[#111111]/88 text-white"
            }`}
          >
            {isSoldOut ? "Sold Out" : product.availabilityLabel}
          </span>
          {tagLabel ? (
            <span
              className={`px-2 py-0.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em] ${
                tagLabel === "Featured"
                  ? "bg-[#E52B20] text-white"
                  : tagLabel === "Bestseller"
                  ? "bg-[#FF8500] text-[#111111] font-semibold"
                  : "bg-[#111111] text-white"
              }`}
            >
              {tagLabel}
            </span>
          ) : product.originalPrice && product.originalPrice > product.price ? (
            <span className="px-2 py-0.5 bg-[#E52B20] text-white font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em]">
              Offer
            </span>
          ) : null}
        </div>

        {/* Bottom Badges: Video Indicator + Quick View (hidden cover when sold out) */}
        {!isSoldOut && product.video && (
          <Link
            href={`/product/${product.slug}?view=video`}
            aria-label={`Watch video for ${product.name}`}
            className="absolute bottom-2.5 left-2.5 bg-[#080808]/90 hover:bg-[#E52B20] text-white px-2.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Video</span>
          </Link>
        )}

        {onQuickView && !isSoldOut && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="absolute bottom-2.5 right-2.5 bg-[#111111]/90 hover:bg-[#E52B20] text-white px-2.5 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Quick View</span>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] ${
                isDark ? "text-[#929292]" : "text-[#757575]"
              }`}
            >
              {product.vehicleTypeLabel || product.categoryLabel}
            </span>
            {tagLabel && (
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em] text-[#FF8500]">
                {tagLabel}
              </span>
            )}
          </div>

          <Link href={`/product/${product.slug}`} className="block mt-1.5">
            <h3 className="font-[family-name:var(--font-space-grotesk)] text-base sm:text-lg font-bold tracking-tight leading-snug group-hover:text-[#E52B20] transition-colors">
              {product.name}
            </h3>
          </Link>

          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm sm:text-base font-semibold">
              <AnimatedPrice amount={product.price} />
            </span>
            {product.originalPrice && (
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#929292] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-current/10 flex items-center gap-2">
          <button
            type="button"
            disabled={isSoldOut}
            onClick={() => {
              if (!isSoldOut) addItem(product, 1);
            }}
            className={`flex-1 py-2.5 px-3 font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 transition-colors ${
              isSoldOut
                ? isDark
                  ? "bg-white/10 text-white/40 cursor-not-allowed"
                  : "bg-[#EFECE4] text-[#929292] cursor-not-allowed"
                : isDark
                ? "bg-[#E52B20] hover:bg-[#FF8500] text-white cursor-pointer"
                : "bg-[#111111] hover:bg-[#E52B20] text-white cursor-pointer"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isSoldOut ? "Sold Out" : "Add to Bag"}</span>
          </button>

          <Link
            href={`/product/${product.slug}`}
            aria-label={`View details for ${product.name}`}
            className={`py-2.5 px-3 border font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1 transition-colors ${
              isDark
                ? "border-white/20 hover:border-white text-white"
                : "border-[#111111]/20 hover:border-[#111111] text-[#111111]"
            }`}
          >
            <span className="hidden xl:inline">Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
