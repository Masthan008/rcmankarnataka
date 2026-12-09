"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Play, ShoppingBag, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import type { Product } from "@/types/catalog";
import { formatINR } from "@/lib/format";
import { getProductTagLabel, isProductSoldOut } from "@/lib/catalog-shared";
import { AnimatedPrice } from "@/components/AnimatedPrice";
import { useCart } from "@/context/CartContext";
import {
  buildWhatsAppUrl,
  formatSingleProductWhatsAppMessage,
} from "@/config/whatsapp";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem } = useCart();
  const [showVideo, setShowVideo] = useState(false);

  const tagLabel = product ? getProductTagLabel(product) : null;
  const isSoldOut = product ? isProductSoldOut(product) : false;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#080808]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => {
            setShowVideo(false);
            onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} quick view`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#F5F2EC] text-[#111111] border border-[#111111]/20 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
          >
            <div className="md:col-span-6 relative aspect-[4/3] md:aspect-auto bg-[#ECE8DF]">
              {isSoldOut ? (
                <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center bg-[#0D0D0D] text-center p-6">
                  <span className="border-2 border-[#E52B20] bg-[#E52B20]/15 px-5 py-2 font-[family-name:var(--font-bebas-neue)] text-4xl tracking-[0.14em] text-white uppercase">
                    Sold Out
                  </span>
                  <span className="mt-2 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#929292]">
                    Currently Out of Stock
                  </span>
                </div>
              ) : showVideo && product.video ? (
                <video
                  src={product.video}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <Image
                  src={product.images[0] ?? "/images/products/titan-monster-truck.jpg"}
                  alt={product.name}
                  fill
                  className="object-cover"
                  style={{ objectFit: product.imageFit ?? "cover", objectPosition: product.imagePosition ?? "center" }}
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              )}

              {tagLabel && (
                <span className="absolute top-3 left-3 bg-[#E52B20] text-white px-2.5 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em]">
                  {tagLabel}
                </span>
              )}

              {!isSoldOut && product.video && (
                <button
                  type="button"
                  onClick={() => setShowVideo((v) => !v)}
                  className="absolute bottom-3 left-3 bg-[#111111]/90 hover:bg-[#E52B20] text-white px-3 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{showVideo ? "Show Photo" : "Watch Video"}</span>
                </button>
              )}
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-white relative">
              <button
                type="button"
                onClick={() => {
                  setShowVideo(false);
                  onClose();
                }}
                aria-label="Close quick view"
                className="absolute top-4 right-4 p-2 hover:bg-[#111111]/8 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.16em] text-[#E52B20]">
                  {product.categoryLabel}
                </p>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold tracking-tight mt-1 pr-8">
                  {product.name}
                </h3>
                <p className="text-xs text-[#555555] mt-1">{product.subtitle}</p>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold">
                    <AnimatedPrice amount={product.price} />
                  </span>
                  {product.originalPrice && (
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm text-[#929292] line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={`inline-block px-2.5 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] ${
                      isSoldOut
                        ? "bg-[#E52B20] text-white font-semibold"
                        : "bg-[#F5F2EC] text-[#111111] border border-[#111111]/15"
                    }`}
                  >
                    {isSoldOut ? "Sold Out" : product.availabilityLabel}
                  </span>
                  {tagLabel && (
                    <span className="inline-block px-2.5 py-1 bg-[#111111] text-white font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em]">
                      {tagLabel}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm text-[#333333] leading-relaxed">
                  {product.description}
                </p>

                <div className="mt-4 pt-4 border-t border-[#111111]/10 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase text-[#929292] block">
                      Type
                    </span>
                    <span className="font-medium">{product.vehicleTypeLabel}</span>
                  </div>
                  <div>
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase text-[#929292] block">
                      Scale
                    </span>
                    <span className="font-medium">{product.specs.scale || "Standard"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => {
                    if (isSoldOut) return;
                    const added = addItem(product, 1);
                    if (added) {
                      setShowVideo(false);
                      onClose();
                    }
                  }}
                  className={`w-full py-3 px-4 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors ${
                    isSoldOut
                      ? "bg-[#E5E2DA] text-[#929292] cursor-not-allowed"
                      : "bg-[#111111] hover:bg-[#E52B20] text-white cursor-pointer"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isSoldOut ? "Sold Out" : "Add to Bag"}</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={buildWhatsAppUrl(
                      formatSingleProductWhatsAppMessage(product, 1)
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3 border border-[#111111]/20 hover:border-[#E52B20] hover:text-[#E52B20] font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <Link
                    href={`/product/${product.slug}`}
                    onClick={() => {
                      setShowVideo(false);
                      onClose();
                    }}
                    className="py-2.5 px-3 border border-[#111111]/20 hover:bg-[#111111] hover:text-white font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.12em] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Full Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
