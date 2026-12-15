"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  RefreshCw,
  ZoomIn,
  Play,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import type { Product, ProductReview } from "@/types/catalog";
import { formatINR } from "@/lib/format";
import { getProductTagLabel, isProductSoldOut } from "@/lib/catalog-shared";
import { AnimatedPrice } from "@/components/AnimatedPrice";
import { useCart } from "@/context/CartContext";
import {
  buildWhatsAppUrl,
  formatSingleProductWhatsAppMessage,
} from "@/config/whatsapp";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import {
  useCatalogLoading,
  useCatalogProducts,
  useCatalogReviews,
} from "@/context/CatalogContext";

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
  initialReviews?: ProductReview[];
}

function ProductVideoParamSync({
  onInitialVideo,
}: {
  onInitialVideo: (enabled: boolean) => void;
}) {
  const searchParams = useSearchParams();
  const viewVideo = searchParams.get("view") === "video";

  useEffect(() => {
    if (viewVideo) {
      onInitialVideo(true);
    }
  }, [viewVideo, onInitialVideo]);

  return null;
}

export function ProductDetailClient({
  product: initialProduct,
  relatedProducts: initialRelatedProducts,
  initialReviews = [],
}: ProductDetailClientProps) {
  const catalogProducts = useCatalogProducts();
  const catalogLoading = useCatalogLoading();
  const catalogReviews = useCatalogReviews();
  const product = catalogProducts.find((item) => item.slug === initialProduct.slug) ?? initialProduct;
  const matchingRelated = catalogProducts.filter((item) => item.category === product.category && item.slug !== product.slug).slice(0, 4);
  const relatedProducts = matchingRelated.length ? matchingRelated : initialRelatedProducts;
  const clientProductReviews = catalogReviews.filter((r) => r.productId === product.id);
  const productReviews =
    !catalogLoading || initialReviews.length === 0
      ? clientProductReviews
      : initialReviews;
  const avgRating =
    productReviews.length > 0
      ? Number(
          (
            productReviews.reduce((sum, item) => sum + item.rating, 0) /
            productReviews.length
          ).toFixed(1)
        )
      : null;
  const { addItem } = useCart();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [videoOverride, setVideoOverride] = useState<boolean | null>(null);
  const [quantity, setQuantity] = useState(1);

  const showVideo = Boolean(product.video) && Boolean(videoOverride);
  const tagLabel = getProductTagLabel(product);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const isUnavailable = isProductSoldOut(product);
  const galleryImages = product.images.length
    ? product.images
    : ["/images/products/titan-monster-truck.jpg"];
  const safeImageIdx = Math.min(selectedImageIdx, galleryImages.length - 1);
  const [loadedSlides, setLoadedSlides] = useState<Record<string, boolean>>({});
  const activeSlideUrl = galleryImages[safeImageIdx];
  const isActiveSlideLoaded = Boolean(loadedSlides[activeSlideUrl]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    });
  };

  const handleAddToCart = () => {
    if (isUnavailable) return;
    const ok = addItem(product, quantity);
    if (ok) {
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1800);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    formatSingleProductWhatsAppMessage(product, quantity)
  );

  const specRows: Array<{ label: string; value: string }> = [
    { label: "RC Vehicle Type", value: product.specs.vehicleType },
    { label: "Scale", value: product.specs.scale },
    { label: "Drive System", value: product.specs.driveSystem },
    { label: "Battery Details", value: product.specs.batteryDetails },
    { label: "Control Range", value: product.specs.controlRange },
    { label: "Top Speed", value: product.specs.topSpeed },
    { label: "Recommended Age", value: product.specs.recommendedAge },
    { label: "Charging Time", value: product.specs.chargingTime },
  ];

  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      <Suspense fallback={null}>
        <ProductVideoParamSync onInitialVideo={(enabled) => setVideoOverride((prev) => prev ?? enabled)} />
      </Suspense>
      {/* Breadcrumb */}
      <div className="bg-white border-b border-[#111111]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-[family-name:var(--font-ibm-plex-mono)] uppercase tracking-[0.12em]">
          <div className="flex items-center gap-2 text-[#555555]">
            <Link href="/" className="hover:text-[#E52B20]">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/collections/${product.category}`}
              className="hover:text-[#E52B20]"
            >
              {product.categoryLabel}
            </Link>
            <span>/</span>
            <span className="text-[#111111] font-semibold truncate max-w-[180px] sm:max-w-none">
              {product.name}
            </span>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[#111111] hover:text-[#E52B20]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </div>

      {/* Main PDP Split */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Gallery & Zoom */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {isUnavailable ? (
              <div className="relative aspect-[4/3] bg-[#0D0D0D] border border-[#111111]/15 flex flex-col items-center justify-center text-center p-6">
                <span className="border-2 border-[#E52B20] bg-[#E52B20]/15 px-6 py-2 font-[family-name:var(--font-bebas-neue)] text-5xl tracking-[0.14em] text-white uppercase">
                  Sold Out
                </span>
                <span className="mt-3 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.18em] text-[#929292]">
                  This model is currently sold out
                </span>
              </div>
            ) : showVideo && product.video ? (
              <div className="relative aspect-[4/3] bg-black border border-[#111111]/15 overflow-hidden">
                <video
                  key={product.video}
                  className="w-full h-full object-contain"
                  src={product.video}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                >
                  Your browser does not support video playback.
                </video>
                <button
                  type="button"
                  onClick={() => setVideoOverride(false)}
                  className="absolute top-3.5 right-3.5 bg-[#111111]/90 hover:bg-[#E52B20] text-white px-3 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] cursor-pointer"
                >
                  Back to Photos
                </button>
              </div>
            ) : <div
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setIsZoomed((z) => !z)}
              className="relative aspect-[4/3] bg-[#ECE8DF] border border-[#111111]/15 overflow-hidden cursor-zoom-in"
            >
              {galleryImages.map((img, idx) => {
                const isActive = idx === safeImageIdx;
                return (
                  <Image
                    key={`${img}-${idx}`}
                    src={img}
                    alt={`${product.name} — view ${idx + 1}`}
                    fill
                    priority={idx === 0}
                    loading="eager"
                    onLoad={() =>
                      setLoadedSlides((prev) =>
                        prev[img] ? prev : { ...prev, [img]: true }
                      )
                    }
                    className={`object-cover transition-opacity duration-150 ease-out ${
                      isActive
                        ? "opacity-100 z-[1]"
                        : "opacity-0 pointer-events-none z-0"
                    }`}
                    style={{
                      objectFit: product.imageFit ?? "cover",
                      objectPosition: product.imagePosition ?? "center",
                      transform: isActive && isZoomed ? "scale(1.65)" : "scale(1)",
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                      transition: isActive
                        ? "opacity 150ms ease-out, transform 200ms ease-out"
                        : "opacity 150ms ease-out",
                    }}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                  />
                );
              })}

              {!isActiveSlideLoaded && (
                <div className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center bg-[#ECE8DF]/40">
                  <span className="inline-flex items-center gap-2 bg-white/95 px-3 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#111111] shadow-sm">
                    <LoaderCircle className="w-3.5 h-3.5 animate-spin text-[#E52B20]" />
                    Loading…
                  </span>
                </div>
              )}

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous product image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImageIdx(
                        (safeImageIdx - 1 + galleryImages.length) %
                          galleryImages.length
                      );
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-[3] bg-white/90 hover:bg-[#111111] hover:text-white text-[#111111] p-2 border border-[#111111]/15 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next product image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedImageIdx(
                        (safeImageIdx + 1) % galleryImages.length
                      );
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-[3] bg-white/90 hover:bg-[#111111] hover:text-white text-[#111111] p-2 border border-[#111111]/15 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              {tagLabel && (
                <div className="absolute top-3.5 left-3.5 z-[3] bg-[#E52B20] text-white px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em]">
                  {tagLabel}
                </div>
              )}
              {product.video && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVideoOverride(true);
                  }}
                  className="absolute bottom-3.5 left-3.5 z-[3] bg-[#111111]/90 hover:bg-[#E52B20] text-white px-3.5 py-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Product Video</span>
                </button>
              )}
              <div className="absolute bottom-3.5 right-3.5 z-[3] bg-white/90 text-[#111111] px-3 py-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 pointer-events-none">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{isZoomed ? "Zoom Active" : "Hover or Tap to Zoom"}</span>
              </div>
            </div>}

            {!isUnavailable && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {galleryImages.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => { setSelectedImageIdx(idx); setVideoOverride(false); }}
                    aria-label={`Select product image ${idx + 1}`}
                    className={`relative aspect-[4/3] bg-[#ECE8DF] overflow-hidden border-2 transition-colors cursor-pointer ${
                      safeImageIdx === idx && !showVideo
                        ? "border-[#E52B20]"
                        : "border-[#111111]/15 hover:border-[#111111]"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="160px"
                    />
                  </button>
                ))}
                {product.video && (
                  <button type="button" onClick={() => setVideoOverride(true)} aria-label={`Play ${product.name} video`} className={`relative aspect-[4/3] bg-[#111111] overflow-hidden border-2 flex items-center justify-center text-white ${showVideo ? "border-[#E52B20]" : "border-[#111111]/15 hover:border-[#111111]"}`}>
                    <Play className="w-7 h-7" />
                    <span className="absolute bottom-1.5 text-[9px] uppercase tracking-wider">Video</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Summary & Actions */}
          <div className="lg:col-span-5 bg-white border border-[#111111]/12 p-5 sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3">
              <Link
                href={`/collections/${product.category}`}
                className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E52B20] hover:underline"
              >
                {product.categoryLabel}
              </Link>
              <div className="flex items-center gap-2">
                {tagLabel && (
                  <span className="px-2.5 py-1 bg-[#E52B20] text-white font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em]">
                    {tagLabel}
                  </span>
                )}
                <span
                  className={`px-2.5 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] ${
                    isUnavailable
                      ? "bg-[#E52B20] text-white font-semibold"
                      : "bg-[#F5F2EC] text-[#111111] border border-[#111111]/15"
                  }`}
                >
                  {isUnavailable ? "Sold Out" : product.availabilityLabel}
                </span>
              </div>
            </div>

            <h1 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold tracking-tight uppercase">
              {product.name}
            </h1>
            <p className="mt-1.5 text-sm text-[#555555]">{product.subtitle}</p>

            {/* Price */}
            <div className="mt-4 pb-4 border-b border-[#111111]/12 flex items-baseline gap-3">
              <span className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold">
                <AnimatedPrice amount={product.price} />
              </span>
              {product.originalPrice && (
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-base text-[#929292] line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="mt-4 text-sm sm:text-base text-[#333333] leading-relaxed">
              {product.description}
            </p>

            {/* Highlights */}
            <ul className="mt-4 flex flex-col gap-1.5">
              {product.highlights.map((h, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-[#444444]"
                >
                  <span className="w-1.5 h-1.5 bg-[#E52B20] mt-1.5 shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            {/* Quantity + Add to Cart + WhatsApp Enquiry */}
            <div className="mt-5 pt-5 border-t border-[#111111]/12 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] text-[#555555]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#111111]/25 bg-[#F5F2EC]">
                  <button
                    type="button"
                    disabled={isUnavailable || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#111111]/10 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-[family-name:var(--font-ibm-plex-mono)] text-sm font-semibold">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={isUnavailable || quantity >= 20}
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#111111]/10 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={isUnavailable}
                onClick={handleAddToCart}
                className={`w-full py-4 px-6 font-[family-name:var(--font-space-grotesk)] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors ${
                  isUnavailable
                    ? "bg-[#EFECE4] text-[#929292] cursor-not-allowed"
                    : addedFeedback
                    ? "bg-[#111111] text-[#FF8500] cursor-pointer"
                    : "bg-[#111111] hover:bg-[#E52B20] text-white cursor-pointer"
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {isUnavailable
                        ? "Sold Out"
                        : "Add to Bag"}
                    </span>
                  </>
                )}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-6 border-2 border-[#E52B20] text-[#E52B20] hover:bg-[#E52B20] hover:text-white font-[family-name:var(--font-space-grotesk)] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>

              <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] text-[#929292] leading-relaxed">
                Enquire via WhatsApp with your selected model and quantity to confirm
                actual availability.
              </p>

              <div className="mt-2 pt-4 border-t border-[#111111]/10 flex flex-col gap-2 text-xs text-[#444444]">
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 shrink-0 text-[#E52B20] mt-0.5" />
                  <span>
                    {(product.shippingFee ?? 0) === 0
                      ? "Free shipping across India"
                      : `Shipping: ${formatINR(product.shippingFee ?? 0)}`}
                    {" · "}Dispatch in 0–{product.dispatchDaysMax ?? 2} days, delivery in 1–{product.deliveryDaysMax ?? 7} days.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <RefreshCw className="w-4 h-4 shrink-0 text-[#E52B20] mt-0.5" />
                  <span>
                    {product.refundAvailable
                      ? `Refund / return available within ${product.returnWindowDays ?? 7} days.`
                      : "Non-refundable model (final sale)."}
                    {" "}
                    <Link href="/shipping-returns" className="underline hover:text-[#E52B20]">
                      Policy details
                    </Link>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Details: Description, Specifications & What's Included */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-[#111111]/12 p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#111111]/12">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase tracking-tight">
                Technical Specifications
              </h2>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292]">
                Model Specifications
              </span>
            </div>

            <dl className="mt-4 divide-y divide-[#111111]/10">
              {specRows.map((row) => (
                <div
                  key={row.label}
                  className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
                >
                  <dt className="sm:col-span-4 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.12em] text-[#757575]">
                    {row.label}
                  </dt>
                  <dd className="sm:col-span-8 text-sm font-medium text-[#111111]">
                    {row.value || "Not specified"}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-4 bg-[#111111] text-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#FF8500] block mb-2">
                Box Contents
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase tracking-tight">
                What&apos;s Included
              </h2>
              <ul className="mt-6 flex flex-col gap-3.5">
                {product.specs.includedAccessories.map((acc, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm text-[#F5F2EC]/90 border-b border-white/10 pb-3"
                  >
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#E52B20] mt-0.5">
                      0{idx + 1}
                    </span>
                    <span>{acc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-8 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292] leading-relaxed">
              Final box contents, battery packs, and chargers are confirmed per
              model before dispatch.
            </p>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="mt-12 bg-white border border-[#111111]/12 p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#111111]/12">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#E52B20] block mb-1.5">
                Verified Feedback
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase tracking-tight">
                Customer Reviews
              </h2>
            </div>
            {avgRating !== null && (
              <div className="inline-flex items-center gap-2.5 bg-[#F5F2EC] border border-[#111111]/12 px-4 py-2">
                <div className="flex items-center gap-0.5 text-[#FF8500]" aria-label={`${avgRating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.round(avgRating) ? "fill-current" : "text-black/20"}`}
                    />
                  ))}
                </div>
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs font-semibold text-[#111111]">
                  {avgRating} / 5 ({productReviews.length} {productReviews.length === 1 ? "review" : "reviews"})
                </span>
              </div>
            )}
          </div>

          {productReviews.length === 0 ? (
            <p className="mt-6 text-sm text-[#666666]">
              No customer reviews recorded for this model yet.
            </p>
          ) : (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
              {productReviews.map((review) => (
                <article
                  key={review.id}
                  className="border border-[#111111]/12 bg-[#FAF9F6] p-5 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#FF8500]" aria-label={`${review.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < review.rating ? "fill-current" : "text-black/20"}`}
                          />
                        ))}
                      </div>
                      <time
                        dateTime={review.reviewDate}
                        className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-wider text-[#777777]"
                      >
                        {review.reviewDate}
                      </time>
                    </div>
                    {review.title && (
                      <h3 className="mt-3 font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#111111]">
                        {review.title}
                      </h3>
                    )}
                    {review.comment && (
                      <p className="mt-2 text-sm text-[#444444] leading-relaxed">
                        {review.comment}
                      </p>
                    )}
                  </div>
                  <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-wider text-[#111111]/70">
                    — {review.authorName}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Related Products */}
        <div className="mt-20 pt-14 border-t border-[#111111]/12">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E52B20] block mb-2">
                Continue Exploring
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                Related RC Models
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] hover:text-[#E52B20]"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onQuickView={setQuickViewProduct}
              />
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
