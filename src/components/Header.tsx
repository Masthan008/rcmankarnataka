"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, X, ArrowUpRight, ChevronRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { useCart } from "@/context/CartContext";
import { BrandLogo } from "@/components/BrandLogo";

const COLLECTION_SUBLINKS = [
  { label: "RC Monster Trucks", href: "/collections/monster-trucks" },
  { label: "RC Off-Road Cars", href: "/collections/off-road" },
  { label: "RC Drift Cars", href: "/collections/drift-cars" },
  { label: "RC Racing Cars", href: "/collections/racing-cars" },
  { label: "RC Crawlers", href: "/collections/crawlers" },
  { label: "RC Stunt Cars", href: "/collections/stunt-cars" },
  { label: "RC Construction Toys", href: "/collections/construction-toys" },
  { label: "RC Rally Cars", href: "/collections/rally-cars" },
];

interface HeaderProps {
  onOpenSearch: () => void;
}

export function Header({ onOpenSearch }: HeaderProps) {
  const pathname = usePathname();
  const { totalItems, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  const mobileMenuOpen = mobileMenuPath === pathname;
  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isTransparent
            ? "bg-gradient-to-b from-[#080808]/85 via-[#080808]/45 to-transparent text-white border-b border-white/10"
            : "bg-[#F5F2EC]/95 backdrop-blur-md text-[#111111] border-b border-[#111111]/12 shadow-[0_1px_0_rgba(17,17,17,0.06)]"
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Official Brand Logo */}
          <Link
            href="/"
            className="min-w-0 shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E52B20]"
            aria-label={`${BRAND_CONFIG.name} Home`}
          >
            <BrandLogo variant={isTransparent ? "light" : "dark"} />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-8"
          >
            {BRAND_CONFIG.navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              if (item.href === "/collections") {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setCollectionsOpen(true)}
                    onMouseLeave={() => setCollectionsOpen(false)}
                  >
                    <Link
                      href={item.href}
                      className={`font-[family-name:var(--font-space-grotesk)] text-[13px] font-medium uppercase tracking-[0.14em] transition-colors py-2 inline-flex items-center gap-1 ${
                        isActive
                          ? "text-[#E52B20]"
                          : isTransparent
                          ? "text-white/90 hover:text-white"
                          : "text-[#111111]/85 hover:text-[#111111]"
                      }`}
                    >
                      {item.label}
                      <span className="text-[10px] opacity-60">+</span>
                    </Link>

                    <AnimatePresence>
                      {collectionsOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 top-full pt-2 w-64"
                        >
                          <div className="bg-[#111111] text-white border border-white/15 p-2 shadow-2xl">
                            <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
                              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#929292]">
                                8 Driving Disciplines
                              </span>
                              <Link
                                href="/collections"
                                className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.15em] text-[#FF8500] hover:underline"
                              >
                                All
                              </Link>
                            </div>
                            {COLLECTION_SUBLINKS.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                className={`flex items-center justify-between px-3 py-2.5 text-xs font-[family-name:var(--font-space-grotesk)] uppercase tracking-[0.1em] transition-colors ${
                                  pathname === sub.href
                                    ? "bg-[#E52B20] text-white"
                                    : "text-white/85 hover:bg-white/10 hover:text-white"
                                }`}
                              >
                                <span>{sub.label}</span>
                                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative font-[family-name:var(--font-space-grotesk)] text-[13px] font-medium uppercase tracking-[0.14em] transition-colors py-2 ${
                    isActive
                      ? "text-[#E52B20]"
                      : isTransparent
                      ? "text-white/90 hover:text-white"
                      : "text-[#111111]/85 hover:text-[#111111]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#E52B20]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Search + Shopping Bag + Mobile Menu */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search RC cars"
              className={`p-2 sm:p-2.5 transition-colors cursor-pointer ${
                isTransparent
                  ? "text-white hover:bg-white/10"
                  : "text-[#111111] hover:bg-[#111111]/8"
              }`}
            >
              <Search className="w-5 h-5 stroke-[1.75]" />
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Shopping bag with ${totalItems} items`}
              className={`relative p-2 sm:p-2.5 inline-flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer ${
                isTransparent
                  ? "text-white hover:bg-white/10"
                  : "text-[#111111] hover:bg-[#111111]/8"
              }`}
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.75]" />
              <motion.span
                key={totalItems}
                initial={totalItems > 0 ? { scale: 1.35 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className={`min-w-5 h-5 px-1 inline-flex items-center justify-center font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-semibold ${
                  totalItems > 0
                    ? "bg-[#E52B20] text-white"
                    : isTransparent
                    ? "bg-white/20 text-white"
                    : "bg-[#111111]/12 text-[#111111]"
                }`}
              >
                {totalItems}
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuPath(pathname)}
              aria-label="Open navigation menu"
              className={`lg:hidden p-2 sm:p-2.5 transition-colors cursor-pointer ${
                isTransparent
                  ? "text-white hover:bg-white/10"
                  : "text-[#111111] hover:bg-[#111111]/8"
              }`}
            >
              <Menu className="w-6 h-6 stroke-[1.75]" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen / Sliding Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#080808]/80 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileMenuPath(null)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto h-full w-full max-w-sm bg-[#111111] text-white flex flex-col border-l border-white/15 overflow-y-auto"
              aria-label="Mobile Navigation"
            >
              <div className="px-6 h-18 flex items-center justify-between border-b border-white/12">
                <BrandLogo variant="light" compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuPath(null)}
                  aria-label="Close navigation menu"
                  className="p-2 text-white/80 hover:text-white cursor-pointer"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 flex-1 flex flex-col gap-6">
                <div className="flex flex-col border-b border-white/12 pb-6">
                  {BRAND_CONFIG.navigation.map((item) => {
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`py-3 font-[family-name:var(--font-bebas-neue)] text-3xl tracking-[0.06em] flex items-center justify-between transition-colors ${
                          isActive
                            ? "text-[#E52B20]"
                            : "text-white hover:text-[#FF8500]"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="w-5 h-5 opacity-50" />
                      </Link>
                    );
                  })}
                </div>

                <div>
                  <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#929292] mb-3">
                    Collections
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {COLLECTION_SUBLINKS.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className={`py-2 px-3 text-sm font-[family-name:var(--font-space-grotesk)] uppercase tracking-[0.08em] border border-white/10 transition-colors ${
                          pathname === sub.href
                            ? "bg-[#E52B20] border-[#E52B20] text-white"
                            : "text-white/80 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-white/12 flex flex-col gap-3">
                  <Link
                    href="/cart"
                    className="w-full py-3.5 px-4 bg-[#E52B20] text-white font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-between"
                  >
                    <span>View Shopping Bag</span>
                    <span className="font-[family-name:var(--font-ibm-plex-mono)]">
                      {totalItems}
                    </span>
                  </Link>
                  <a
                    href={BRAND_CONFIG.social.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 border border-white/20 text-white/85 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.14em] flex items-center justify-between hover:border-white/45"
                  >
                    <span>Instagram {BRAND_CONFIG.social.instagramHandle}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
