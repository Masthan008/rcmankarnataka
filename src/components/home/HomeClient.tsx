"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Layers,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { CATEGORIES } from "@/data/categories";
import { BRAND_CONFIG } from "@/config/brand";
import type { Product } from "@/types/catalog";
import { ProductCard } from "@/components/ProductCard";
import { QuickViewModal } from "@/components/QuickViewModal";
import { useCatalogCategories, useCatalogOffers, useCatalogProducts } from "@/context/CatalogContext";

gsap.registerPlugin(ScrollTrigger);

const WHY_BLOCKS = [
  {
    number: "01",
    title: "Explore RC car collections",
    description:
      "Browse eight distinct driving and play categories — from monster trucks and desert buggies to drift coupes, rally rigs, and RC construction toys.",
    icon: Layers,
  },
  {
    number: "02",
    title: "Discover different driving styles",
    description:
      "Compare terrain focus, scale proportions, and chassis styles to match asphalt circuits, rocky trails, or backyard ramps.",
    icon: Compass,
  },
  {
    number: "03",
    title: "Find your next RC adventure",
    description:
      "Whether stepping into your first hobby-grade drive or expanding a garage lineup, explore models built for tactile fun.",
    icon: Sparkles,
  },
  {
    number: "04",
    title: "Easy WhatsApp ordering",
    description:
      "Build your shortlist in the bag and send a prefilled enquiry directly to RC Man Karnataka on WhatsApp to confirm availability.",
    icon: MessageCircle,
  },
];

const GALLERY_TILES = [
  {
    src: "/images/categories/monster-trucks.jpg",
    alt: "1/8 scale matte charcoal RC monster truck on dark volcanic rock",
    label: "Monster Trucks",
  },
  {
    src: "/images/categories/off-road.jpg",
    alt: "RC desert buggy kicking up red laterite dirt",
    label: "Off-Road Action",
  },
  {
    src: "/images/categories/drift-cars.jpg",
    alt: "Widebody RC drift coupe sliding on indoor asphalt",
    label: "Drift Balance",
  },
  {
    src: "/images/categories/crawlers.jpg",
    alt: "4x4 scale rock crawler climbing mossy boulders",
    label: "Trail Crawlers",
  },
  {
    src: "/images/categories/racing-cars.jpg",
    alt: "1/8 RC GT track racer taking an asphalt apex",
    label: "Circuit Apex",
  },
  {
    src: "/images/categories/stunt-cars.jpg",
    alt: "RC stunt truggy launching off a dirt ramp at dusk",
    label: "Ramp Air",
  },
  {
    src: "/images/categories/construction-toys.jpg",
    alt: "1/14 scale Huina RC construction excavator with metal bucket",
    label: "Construction",
  },
  {
    src: "/images/categories/rally-cars.jpg",
    alt: "Rally-raid RC rig with roof spotlights",
    label: "Rally Stage",
  },
];

export function HomeClient() {
  const heroSectionRef = useRef<HTMLElement>(null);
  const bestsellerTrackRef = useRef<HTMLDivElement>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  const products = useCatalogProducts();
  const offers = useCatalogOffers();
  const managedCategories = useCatalogCategories();
  const homepageCategories = managedCategories.length
    ? managedCategories.filter((item) => item.nodeType === "category").map((item) => {
        const legacy = CATEGORIES.find((category) => category.slug === item.slug);
        return {
          slug: item.slug,
          name: item.name,
          cardImage: item.imageUrl || legacy?.cardImage || "/images/editorial/banner.jpg",
          accentLabel: legacy?.accentLabel || "RC Man Collection",
          description: item.description || legacy?.editorialIntro || `Explore ${item.name}.`,
        };
      })
    : CATEGORIES;
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 8);
  const bestsellerProducts = products.filter((p) => p.isBestseller);
  const newArrivalProducts = products.filter((p) => p.isNewArrival).slice(0, 8);
  const videoProducts = products.filter((p) => Boolean(p.video)).slice(0, 4);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-clip-reveal",
        { clipPath: "inset(8% 0% 8% 0%)", scale: 1.08 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        ".hero-stagger",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.15,
        }
      );

      gsap.utils.toArray<HTMLElement>(".reveal-block").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>(".text-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0, clipPath: "inset(0 0 45% 0)" },
          {
            y: 0,
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>(".text-reveal-copy").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            delay: 0.12,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          }
        );
      });
    }, heroSectionRef);

    return () => ctx.revert();
  }, []);

  const scrollBestsellers = (direction: "left" | "right") => {
    if (!bestsellerTrackRef.current) return;
    const delta = direction === "left" ? -360 : 360;
    bestsellerTrackRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div ref={heroSectionRef as React.RefObject<HTMLDivElement>}>
      {/* SECTION A — CINEMATIC HERO */}
      <section className="relative min-h-[92vh] sm:min-h-[96vh] bg-[#080808] text-white flex items-end overflow-hidden">
        <div className="hero-clip-reveal absolute inset-0">
          <Image
            src="/images/editorial/hero.jpg"
            alt="1/8 scale matte black and racing red RC monster truck kicking up dirt at golden hour"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/45 to-[#080808]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/85 via-[#080808]/35 to-transparent" />
        </div>

        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 pt-32 pb-12 sm:pb-16 lg:pb-20">
          <div className="max-w-3xl">
            <div className="hero-stagger inline-flex items-center gap-3 mb-5">
              <span className="h-[2px] w-8 bg-[#E52B20]" />
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#FF8500]">
                {BRAND_CONFIG.name} · Remote-Control Garage
              </span>
            </div>

            <h1 className="hero-stagger font-[family-name:var(--font-bebas-neue)] text-[56px] sm:text-[84px] lg:text-[112px] leading-[0.9] tracking-[0.02em] uppercase">
              <span className="hero-word hero-word-first">Small Machines.</span>
              <br />
              <span className="hero-word hero-word-second text-[#F5F2EC]">Big Adventures.</span>
            </h1>

            <p className="hero-stagger mt-5 text-base sm:text-lg text-[#F5F2EC]/85 max-w-xl leading-relaxed">
              Discover the thrill of remote-control cars. Built for excitement,
              designed for adventure.
            </p>

            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/shop"
                className="bg-[#E52B20] hover:bg-[#FF8500] text-white px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2.5 transition-colors duration-200"
              >
                <span>Explore RC Cars</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/collections"
                className="border border-white/35 hover:border-white bg-[#111111]/60 hover:bg-white hover:text-[#111111] text-white px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors duration-200"
              >
                <span>Discover the Collection</span>
              </Link>
            </div>
          </div>

          {/* Bottom Editorial Telemetry Strip */}
          <div className="hero-stagger mt-12 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.16em] text-[#929292]">
            <div>
              <span className="text-white block">08 Disciplines</span>
              <span>Trail · Track · Construction</span>
            </div>
            <div>
              <span className="text-white block">Curated Showcase</span>
              <span>Browse Anytime · 24/7</span>
            </div>
            <div>
              <span className="text-white block">Direct Assistance</span>
              <span>WhatsApp Enquiry</span>
            </div>
            <div className="sm:text-right">
              <span className="text-[#FF8500] block">Karnataka RC Hub</span>
              <span>Scroll to Explore</span>
            </div>
          </div>
        </div>
      </section>

      {offers.length > 0 && (
        <section
          aria-label="Current offers"
          className="bg-[#F5F2EC] px-4 py-12 sm:px-8 sm:py-16 lg:px-12 border-b border-[#111111]/10"
        >
          <div
            className={`mx-auto grid gap-8 ${
              offers.length === 1
                ? "max-w-[1120px] grid-cols-1"
                : "max-w-[1440px] sm:grid-cols-2"
            }`}
          >
            {offers.map((offer) => (
              <Link
                key={offer.id}
                href={`/offers/${encodeURIComponent(offer.slug)}`}
                className="group block overflow-hidden border-2 border-[#111111]/15 bg-white text-[#111111] shadow-[0_18px_45px_rgba(17,17,17,0.08)] transition-all duration-300 hover:border-[#E52B20] hover:shadow-[0_24px_55px_rgba(229,43,32,0.14)]"
              >
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#080808] border-b border-[#111111]/10">
                  <Image
                    src={offer.imageUrl}
                    alt={offer.title}
                    fill
                    sizes={
                      offers.length === 1
                        ? "(max-width: 1120px) 100vw, 1120px"
                        : "(max-width: 640px) 100vw, 50vw"
                    }
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                    style={{
                      objectFit: offer.imageFit ?? "contain",
                      objectPosition: offer.imagePosition ?? "center",
                    }}
                  />
                </div>

                <div
                  className={`p-6 sm:p-8 ${
                    offers.length === 1
                      ? "lg:p-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6"
                      : "flex flex-col justify-between gap-5"
                  }`}
                >
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E52B20]">
                      <span className="h-[2px] w-5 bg-[#FF8500]" />
                      Limited Offer
                    </span>
                    <h2 className="mt-3 font-[family-name:var(--font-bebas-neue)] text-4xl uppercase leading-[0.95] text-[#111111] sm:text-5xl">
                      {offer.title}
                    </h2>
                    {offer.subtitle && (
                      <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#4A4A4A]">
                        {offer.subtitle}
                      </p>
                    )}
                  </div>

                  <span className="inline-flex w-fit shrink-0 items-center gap-2.5 bg-[#E52B20] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors group-hover:bg-[#FF8500]">
                    Explore Offer <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* RC MAN KARNATAKA SCROLLING ANNOUNCEMENT */}
      <section
        aria-label="RC Man Karnataka information"
        className="overflow-hidden bg-[#E52B20] text-white border-y border-black/20"
      >
        <p className="sr-only">RC Man Karnataka is online 24/7. Browse RC cars and collections, and send availability enquiries on WhatsApp.</p>
        <div className="home-marquee flex w-max items-center py-4 sm:py-5" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
              {[
                "RC MAN KARNATAKA",
                "ONLINE 24/7 — BROWSE ANYTIME",
                "MONSTER TRUCKS · DRIFT · OFF-ROAD · CRAWLERS",
                "EXPLORE THE COLLECTION · WHATSAPP ENQUIRIES",
              ].map((item) => (
                <span key={item} className="mx-5 sm:mx-8 inline-flex items-center gap-5 sm:gap-8 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em]">
                  {item}
                  <span className="text-[#FFB36B]" aria-hidden="true">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* SECTION B — BRAND INTRODUCTION */}
      <section className="bg-[#F5F2EC] text-[#111111] py-20 sm:py-28 border-b border-[#111111]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 relative aspect-[4/3] bg-[#111111] overflow-hidden border border-[#111111]/15">
              <Image
                src="/images/categories/crawlers.jpg"
                alt="1/10 scale 4x4 RC crawler navigating rocky trail terrain"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute bottom-4 left-4 bg-[#111111]/90 text-white px-3.5 py-2 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em]">
                Precision Chassis &amp; Control
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-4">
                Brand Ethos
              </span>
              <h2 className="text-reveal font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-6xl lg:text-7xl leading-[0.94] tracking-[0.02em] uppercase">
                More Than a Hobby.
                <br />
                It&apos;s a Way to Play.
              </h2>
              <p className="text-reveal-copy mt-6 text-base sm:text-lg text-[#333333] leading-relaxed max-w-xl">
                Every throttle pull connects you to suspension travel, tire grip,
                and terrain feedback. Whether carving red dirt trails at dusk or
                linking widebody drift corners on smooth tarmac, RC driving
                turns ordinary open ground into a personal proving circuit.
              </p>
              <p className="mt-4 text-sm sm:text-base text-[#555555] leading-relaxed max-w-xl">
                RC Man Karnataka curates distinct remote-control machines across
                eight dedicated driving and play styles—built for enthusiasts,
                newcomers, and weekend trail crews alike.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/about"
                  className="bg-[#111111] hover:bg-[#E52B20] text-white px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors"
                >
                  <span>Read Our Brand Story</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/shop"
                  className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] hover:text-[#E52B20] border-b border-[#111111] hover:border-[#E52B20] pb-1 transition-colors"
                >
                  Browse All Models
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION C — SHOP BY CATEGORY */}
      <section
        id="categories"
        className="bg-[#FFFFFF] text-[#111111] py-20 sm:py-28 border-b border-[#111111]/10"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
                {homepageCategories.length.toString().padStart(2, "0")} Driving &amp; Play Categories
              </span>
              <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
                Shop By Category
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#555555] max-w-md">
              Choose your discipline. Each collection pairs distinct chassis
              architecture with its ideal surface.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {homepageCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/collections/${category.slug}`}
                className="reveal-block group relative bg-[#111111] text-white overflow-hidden border border-[#111111]/15 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#181818]">
                  <Image
                    src={category.cardImage}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/25 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 bg-[#080808]/85 border border-white/15 px-2.5 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#FF8500]">
                    {category.accentLabel}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between bg-[#111111]">
                  <div>
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl sm:text-2xl font-bold uppercase tracking-tight group-hover:text-[#FF8500] transition-colors">
                      {category.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#929292] leading-relaxed">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/12 flex items-center justify-between">
                    <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-white group-hover:text-[#E52B20] transition-colors">
                      Explore Collection
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#E52B20] transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION D — FEATURED PRODUCTS */}
      <section className="bg-[#F5F2EC] text-[#111111] py-20 sm:py-28">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
                Featured Garage Lineup
              </span>
              <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
                Featured Models
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] bg-[#111111] hover:bg-[#E52B20] text-white px-5 py-3 transition-colors"
              >
                <span>View All ({products.length})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION E — FULL-WIDTH CINEMATIC BANNER */}
      <section className="relative bg-[#080808] text-white py-28 sm:py-36 overflow-hidden">
        <Image
          src="/images/editorial/banner.jpg"
          alt="Two hobby-grade RC off-road trucks racing across red dirt track at twilight"
          fill
          className="object-cover object-center opacity-70"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/95 via-[#080808]/70 to-[#080808]/45" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block max-w-2xl">
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FF8500] block mb-4">
              Built for Open Terrain &amp; Track Nights
            </span>
            <h2 className="text-reveal font-[family-name:var(--font-bebas-neue)] text-6xl sm:text-8xl leading-[0.9] tracking-[0.02em] uppercase">
              Built for the Thrill.
            </h2>
            <p className="mt-5 text-base sm:text-xl text-[#F5F2EC]/85 max-w-lg leading-relaxed">
              Find your next adventure, one RC car at a time.
            </p>
            <div className="mt-8">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 bg-[#E52B20] hover:bg-[#FF8500] text-white px-8 py-4 font-[family-name:var(--font-space-grotesk)] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                <span>Shop the Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION F — WHY RC MAN KARNATAKA */}
      <section className="bg-[#F5F2EC] text-[#111111] py-20 sm:py-28 border-b border-[#111111]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block mb-12 max-w-2xl">
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
              The Experience
            </span>
            <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
              Why RC Man Karnataka
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#111111]/12">
            {WHY_BLOCKS.map((block) => {
              const Icon = block.icon;
              return (
                <div
                  key={block.number}
                  className="reveal-block p-7 sm:p-8 bg-white border-r border-b border-[#111111]/12 flex flex-col justify-between gap-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#E52B20] font-semibold tracking-[0.14em]">
                      {block.number}
                    </span>
                    <Icon className="w-5 h-5 text-[#111111]" />
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold uppercase tracking-tight">
                      {block.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-[#555555] leading-relaxed">
                      {block.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION G — BESTSELLERS HORIZONTAL COLLECTION */}
      <section className="bg-[#111111] text-white py-20 sm:py-28 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-3">
                Top Picks
              </span>
              <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
                Bestsellers Lineup
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollBestsellers("left")}
                aria-label="Scroll bestsellers left"
                className="w-11 h-11 border border-white/25 hover:border-white hover:bg-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollBestsellers("right")}
                aria-label="Scroll bestsellers right"
                className="w-11 h-11 border border-white/25 hover:border-white hover:bg-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={bestsellerTrackRef}
            className="rc-scroll-strip-dark flex gap-5 overflow-x-auto pb-6 snap-x snap-mandatory"
          >
            {bestsellerProducts.map((product) => (
              <div
                key={product.id}
                className="min-w-[270px] sm:min-w-[310px] max-w-[320px] snap-start shrink-0"
              >
                <ProductCard
                  product={product}
                  variant="dark"
                  onQuickView={setQuickViewProduct}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION G2 — NEW ARRIVALS */}
      {newArrivalProducts.length > 0 && (
        <section className="bg-[#F5F2EC] text-[#111111] py-20 sm:py-24 border-b border-[#111111]/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="reveal-block flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div>
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
                  Just Landed
                </span>
                <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] bg-[#111111] hover:bg-[#E52B20] text-white px-5 py-3 transition-colors w-fit"
              >
                <span>Shop All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newArrivalProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION G3 — PRODUCT VIDEOS IN ACTION */}
      {videoProducts.length > 0 && (
        <section className="bg-[#080808] text-white py-20 sm:py-24 border-b border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
            <div className="reveal-block flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
              <div>
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-3">
                  Watch In Action
                </span>
                <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
                  Product Videos
                </h2>
              </div>
              <Link
                href="/shop"
                className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#FF8500] hover:text-white"
              >
                Browse All Models →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {videoProducts.map((product) => (
                <div
                  key={product.id}
                  className="border border-white/15 bg-[#111111] overflow-hidden flex flex-col"
                >
                  <video
                    src={product.video}
                    controls
                    playsInline
                    preload="metadata"
                    className="aspect-video w-full bg-black object-contain"
                  />
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#FF8500]">
                        {product.categoryLabel}
                      </p>
                      <h3 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold truncate mt-0.5">
                        {product.name}
                      </h3>
                    </div>
                    <Link
                      href={`/product/${product.slug}`}
                      className="shrink-0 bg-[#E52B20] hover:bg-[#FF8500] text-white px-4 py-2.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                    >
                      View Model
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION H — INSTAGRAM VISUAL GALLERY */}
      <section className="bg-[#FFFFFF] text-[#111111] py-20 sm:py-28">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="reveal-block flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
                Community &amp; Drive Visuals
              </span>
              <h2 className="text-reveal font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold tracking-tight uppercase">
                Follow the Drive on Instagram
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#555555] max-w-xl">
                Curated RC hobby gallery showcasing driving environments across
                our collections. Visit our official Instagram for real updates.
              </p>
            </div>

            <a
              href={BRAND_CONFIG.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#111111] hover:bg-[#E52B20] text-white px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors shrink-0 w-fit"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>{BRAND_CONFIG.social.instagramHandle}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {GALLERY_TILES.map((tile, idx) => (
              <a
                key={idx}
                href={BRAND_CONFIG.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-[3/4] bg-[#111111] overflow-hidden border border-[#111111]/10"
              >
                <Image
                  src={tile.src}
                  alt={tile.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 17vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em]">
                    {tile.label}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#FF8500] opacity-80 group-hover:opacity-100" />
                </div>
              </a>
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
