"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { AnimatedPrice } from "@/components/AnimatedPrice";
import {
  WHATSAPP_CONFIG,
  buildWhatsAppUrl,
  formatCartOrderWhatsAppMessage,
} from "@/config/whatsapp";

export default function CartPage() {
  const {
    items,
    totalItems,
    subtotal,
    isHydrated,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const whatsappMessage =
    items.length > 0 ? formatCartOrderWhatsAppMessage(items) : "";
  const whatsappUrl = items.length > 0 ? buildWhatsAppUrl(whatsappMessage) : "#";

  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      <section className="bg-[#111111] text-white py-12 sm:py-16 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-2">
              WhatsApp Order Builder
            </span>
            <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] uppercase">
              Your Shopping Bag
            </h1>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F2EC] hover:text-[#FF8500]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
        {!isHydrated ? (
          <div className="bg-white border border-[#111111]/12 p-12 text-center font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.16em] text-[#555555]">
            Loading saved bag...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white border border-[#111111]/12 p-12 sm:p-20 text-center max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-[#F5F2EC] border border-[#111111]/15 mx-auto flex items-center justify-center mb-6">
              <ShoppingBag className="w-7 h-7 text-[#E52B20]" />
            </div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold uppercase tracking-tight">
              Your Shopping Bag Is Empty
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#555555] leading-relaxed max-w-md mx-auto">
              Add RC models from our catalogue to calculate your
              estimated total and send a prefilled enquiry on WhatsApp.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/shop"
                className="bg-[#111111] hover:bg-[#E52B20] text-white px-7 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
              >
                <span>Browse RC Cars</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/collections"
                className="border border-[#111111]/25 hover:border-[#111111] px-7 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                Explore Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 bg-white border border-[#111111]/12">
              <div className="px-6 py-4 border-b border-[#111111]/12 flex items-center justify-between">
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] text-[#555555]">
                  {totalItems} {totalItems === 1 ? "Model" : "Models"} Selected
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.12em] text-[#929292] hover:text-[#E52B20] cursor-pointer"
                >
                  Clear Bag
                </button>
              </div>

              <ul className="divide-y divide-[#111111]/10">
                {items.map((item) => (
                  <li
                    key={item.productId}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 sm:items-center"
                  >
                    <Link
                      href={item.offerSlug ? `/offers/${item.offerSlug}` : `/product/${item.slug}`}
                      className="relative w-full sm:w-36 aspect-[4/3] bg-[#ECE8DF] border border-[#111111]/10 shrink-0 overflow-hidden"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        style={{ objectFit: item.imageFit ?? "cover", objectPosition: item.imagePosition ?? "center" }}
                        sizes="160px"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#E52B20]">
                        {item.categoryLabel}
                      </p>
                      <Link
                        href={item.offerSlug ? `/offers/${item.offerSlug}` : `/product/${item.slug}`}
                        className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold hover:text-[#E52B20] transition-colors block mt-0.5"
                      >
                        {item.name}
                      </Link>
                      {item.includedProducts?.length ? (
                        <p className="mt-1 text-xs leading-relaxed text-[#555555]">
                          Includes: {item.includedProducts.join(", ")}
                        </p>
                      ) : (
                        <p className="font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#555555] mt-1">
                          Unit Price: {formatINR(item.price)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      {item.offerBundlePrice != null ? (
                        <span className="px-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase text-[#555555]">{item.quantity} items</span>
                      ) : <div className="inline-flex items-center border border-[#111111]/20 bg-[#F5F2EC]">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item.productId)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#111111]/10 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center font-[family-name:var(--font-ibm-plex-mono)] text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => increaseQuantity(item.productId)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-9 h-9 flex items-center justify-center hover:bg-[#111111]/10 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>}

                      <div className="text-right min-w-[92px]">
                        <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold">
                          <AnimatedPrice amount={item.offerBundlePrice ?? item.price * item.quantity} />
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="p-2 text-[#929292] hover:text-[#E52B20] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Order Summary & WhatsApp Enquiry */}
            <aside className="lg:col-span-4 bg-[#111111] text-white p-6 sm:p-8 lg:sticky lg:top-28">
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#FF8500] block mb-2">
                Enquiry Summary
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase tracking-tight">
                Order Through WhatsApp
              </h2>

              <div className="mt-6 pt-5 border-t border-white/12 flex flex-col gap-3 text-sm">
                <div className="flex items-center justify-between text-[#929292]">
                  <span>Total Quantity</span>
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-white">
                    {totalItems}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#929292]">
                  <span>Estimated Subtotal</span>
                  <span className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                    <AnimatedPrice amount={subtotal} />
                  </span>
                </div>
              </div>

              <div className="mt-6 bg-[#1A1A1A] border border-white/10 p-4">
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292] mb-2">
                  Prefilled WhatsApp Message Preview
                </p>
                <pre className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] text-[#F5F2EC]/85 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                  {whatsappMessage}
                </pre>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full py-4 px-5 bg-[#E52B20] hover:bg-[#FF8500] text-white font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order Through WhatsApp</span>
              </a>

              <p className="mt-4 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] text-[#929292] leading-relaxed">
                This sends an order enquiry to {WHATSAPP_CONFIG.displayNumber}.
                No payment is collected online — RC Man Karnataka will confirm
                availability and delivery details directly.
              </p>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
