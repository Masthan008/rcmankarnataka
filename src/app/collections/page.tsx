import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { CategoryCount } from "@/components/collections/CategoryCount";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore eight RC driving and play collections: Monster Trucks, Off-Road Cars, Drift Cars, Racing Cars, Crawlers, Stunt Cars, Construction Toys, and Rally Cars.",
};

export default function CollectionsOverviewPage() {
  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      <section className="bg-[#111111] text-white py-16 sm:py-24 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-3">
            Eight Specialized Categories
          </span>
          <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl lg:text-8xl leading-[0.9] uppercase">
            Discover the Collection
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#929292] max-w-2xl leading-relaxed">
            Each RC category is engineered around a distinct surface and driving
            rhythm. Select a collection below to inspect demonstration models.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {CATEGORIES.map((category) => {
            return (
              <Link
                key={category.slug}
                href={`/collections/${category.slug}`}
                className="group bg-white border border-[#111111]/15 hover:border-[#111111] transition-colors flex flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] bg-[#111111] overflow-hidden">
                  <Image
                    src={category.heroImage}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute top-4 left-4 bg-[#111111]/90 text-white px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em]">
                    {category.accentLabel}
                  </div>
                  <div className="absolute top-4 right-4 bg-[#E52B20] text-white px-3 py-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.14em]">
                    <CategoryCount slug={category.slug} />
                  </div>
                </div>

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold uppercase tracking-tight group-hover:text-[#E52B20] transition-colors">
                      {category.name}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-base text-[#555555] leading-relaxed">
                      {category.editorialIntro}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#111111]/10 flex items-center justify-between">
                    <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-[#929292]">
                      {category.terrainFocus}
                    </span>
                    <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] group-hover:text-[#E52B20]">
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
