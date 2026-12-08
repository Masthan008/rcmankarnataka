"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, X } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { formatINR } from "@/lib/format";
import { useCatalogProducts } from "@/context/CatalogContext";

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const products = useCatalogProducts();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const trimmed = query.trim().toLowerCase();

  const matches = useMemo(() => {
    if (!trimmed) return products.slice(0, 4);
    return products.filter((p) => {
      return (
        p.name.toLowerCase().includes(trimmed) ||
        p.categoryLabel.toLowerCase().includes(trimmed) ||
        p.vehicleTypeLabel.toLowerCase().includes(trimmed) ||
        p.subtitle.toLowerCase().includes(trimmed)
      );
    });
  }, [products, trimmed]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#080808]/80 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Search RC Cars"
        >
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-[#F5F2EC] text-[#111111] border border-[#111111]/20 shadow-2xl overflow-hidden"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-5 sm:px-7 py-4 bg-white border-b border-[#111111]/12">
              <Search className="w-5 h-5 text-[#E52B20] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by RC model, category, or type (e.g. Excavator, Drift, Buggy)..."
                className="w-full bg-transparent text-sm sm:text-base font-[family-name:var(--font-inter)] text-[#111111] placeholder:text-[#929292] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#555555] hover:text-[#E52B20] px-2 py-1 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-1.5 hover:bg-[#111111]/8 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Category Pills */}
            <div className="px-5 sm:px-7 py-3 bg-[#EFECE4] border-b border-[#111111]/10 flex flex-wrap items-center gap-2">
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#929292] shrink-0 mr-1">
                Quick Filter:
              </span>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setQuery(cat.shortTitle)}
                  className="shrink-0 px-2.5 py-1 text-[11px] font-[family-name:var(--font-space-grotesk)] font-medium uppercase tracking-[0.08em] bg-white border border-[#111111]/15 hover:border-[#E52B20] hover:text-[#E52B20] transition-colors cursor-pointer"
                >
                  {cat.shortTitle}
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="p-5 sm:p-7 max-h-[60vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.16em] text-[#555555]">
                  {trimmed
                    ? `${matches.length} ${matches.length === 1 ? "Model" : "Models"} Found`
                    : "Popular RC Models"}
                </p>
                <Link
                  href={trimmed ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop"}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.12em] text-[#E52B20] hover:underline"
                >
                  <span>Open Full Shop</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {matches.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-[#111111]/20 bg-white/60">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-base font-bold uppercase">
                    No Matching RC Cars Found
                  </p>
                  <p className="text-sm text-[#555555] mt-1.5">
                    Try searching for Monster Truck, Buggy, Drift, Crawler, GT, or Truggy.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-4 px-4 py-2 bg-[#111111] text-white text-xs font-[family-name:var(--font-space-grotesk)] uppercase tracking-[0.14em] cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {matches.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.slug}`}
                      onClick={onClose}
                      className="group flex items-center gap-4 p-3 bg-white border border-[#111111]/10 hover:border-[#111111] transition-colors"
                    >
                      <div className="relative w-20 h-16 shrink-0 bg-[#ECE8DF] overflow-hidden">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="80px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em] text-[#929292]">
                          {product.vehicleTypeLabel}
                        </p>
                        <h4 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-[#111111] group-hover:text-[#E52B20] transition-colors truncate">
                          {product.name}
                        </h4>
                        <p className="font-[family-name:var(--font-ibm-plex-mono)] text-xs font-semibold mt-0.5">
                          {formatINR(product.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
