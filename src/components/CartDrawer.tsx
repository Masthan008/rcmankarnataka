"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { useCart } from "@/context/CartContext";
import { AnimatedPrice } from "@/components/AnimatedPrice";
import {
  buildWhatsAppUrl,
  formatCartOrderWhatsAppMessage,
} from "@/config/whatsapp";

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();

  const whatsappHref =
    items.length > 0
      ? buildWhatsAppUrl(formatCartOrderWhatsAppMessage(items))
      : "#";

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-[#080808]/65 backdrop-blur-xs flex justify-end"
          onClick={closeDrawer}
          aria-modal="true"
          role="dialog"
          aria-label="Shopping Bag"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#F5F2EC] text-[#111111] h-full flex flex-col border-l border-[#111111]/15 shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#111111]/12 flex items-center justify-between bg-[#FFFFFF]">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#E52B20]" />
                <div>
                  <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold uppercase tracking-[0.08em]">
                    Your Bag
                  </h2>
                  <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#929292] uppercase tracking-[0.12em]">
                    {totalItems} {totalItems === 1 ? "Model" : "Models"} Selected
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag drawer"
                className="p-2 hover:bg-[#111111]/8 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 border border-[#111111]/15 bg-white flex items-center justify-center mb-5">
                    <ShoppingBag className="w-7 h-7 text-[#929292]" />
                  </div>
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold uppercase tracking-[0.06em]">
                    Your Bag Is Empty
                  </h3>
                  <p className="text-sm text-[#555555] mt-2 max-w-xs leading-relaxed">
                    Browse our RC catalogue and add machines to build your WhatsApp order enquiry.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="mt-6 inline-flex items-center gap-2 bg-[#111111] hover:bg-[#E52B20] text-white px-6 py-3.5 text-xs font-[family-name:var(--font-space-grotesk)] font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <span>Explore RC Cars</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <ul className="flex flex-col divide-y divide-[#111111]/10">
                  {items.map((item) => (
                    <li key={item.productId} className="py-4 flex gap-4">
                      <Link
                        href={item.offerSlug ? `/offers/${item.offerSlug}` : `/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="relative w-24 h-20 shrink-0 bg-[#ECE8DF] border border-[#111111]/10 overflow-hidden"
                      >
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          style={{ objectFit: item.imageFit ?? "cover", objectPosition: item.imagePosition ?? "center" }}
                          sizes="96px"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292]">
                              {item.categoryLabel}
                            </p>
                            <Link
                              href={item.offerSlug ? `/offers/${item.offerSlug}` : `/product/${item.slug}`}
                              onClick={closeDrawer}
                              className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-[#111111] hover:text-[#E52B20] transition-colors line-clamp-1"
                            >
                              {item.name}
                            </Link>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1 text-[#929292] hover:text-[#E52B20] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {item.includedProducts?.length ? (
                          <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-black/55">
                            Includes: {item.includedProducts.join(", ")}
                          </p>
                        ) : null}

                        <div className="mt-3 flex items-center justify-between">
                          {item.offerBundlePrice != null ? (
                            <span className="text-[10px] font-semibold uppercase text-black/55">{item.quantity} item bundle</span>
                          ) : <div className="inline-flex items-center border border-[#111111]/20 bg-white">
                            <button
                              type="button"
                              onClick={() => decreaseQuantity(item.productId)}
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#111111]/8 transition-colors cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center font-[family-name:var(--font-ibm-plex-mono)] text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => increaseQuantity(item.productId)}
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#111111]/8 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>}

                          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-sm font-semibold">
                            <AnimatedPrice amount={item.offerBundlePrice ?? item.price * item.quantity} />
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer Actions */}
            {items.length > 0 && (
              <div className="p-6 bg-white border-t border-[#111111]/12 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] text-[#555555]">
                    Estimated Subtotal
                  </span>
                  <span className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold">
                    <AnimatedPrice amount={subtotal} />
                  </span>
                </div>
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] text-[#929292] leading-relaxed">
                  WhatsApp enquiry: send your selected list to confirm availability and delivery.
                </p>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 bg-[#E52B20] hover:bg-[#c92218] text-white font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Order Through WhatsApp</span>
                </a>

                <Link
                  href="/cart"
                  onClick={closeDrawer}
                  className="w-full py-3 px-5 border border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111] font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-center transition-colors"
                >
                  View Full Bag & Continue
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
