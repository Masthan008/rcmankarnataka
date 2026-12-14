import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { BRAND_CONFIG } from "@/config/brand";
import { CATEGORIES } from "@/data/categories";

export const metadata: Metadata = {
  title: "About",
  description:
    "The passion behind every RC drive — discover RC Man Karnataka's editorial story, driving styles, and RC car collections.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About RC Man Karnataka",
    description:
      "Discover RC Man Karnataka's story, driving experiences, and remote-control car collections.",
    url: "/about",
  },
};

const DRIVING_EXPERIENCES = [
  {
    title: "All-Terrain Bashing",
    body: "High-clearance Monster Trucks and Stunt Truggies built for open dirt lots, gravel runs, and ramp jumps.",
  },
  {
    title: "Tarmac Precision & Drift",
    body: "Low-center-of-gravity Drift Cars and Circuit GT Racers tailored for clean cornering lines and sideways balance.",
  },
  {
    title: "Technical Crawling & Earthmoving",
    body: "Patient 4x4 Rock Crawlers and working RC Construction Excavators and Dump Haulers built for tactical control.",
  },
];

export default function AboutPage() {
  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      {/* Editorial Hero */}
      <section className="bg-[#080808] text-white py-16 sm:py-24 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.22em] text-[#FF8500] block mb-4">
              Brand Story · {BRAND_CONFIG.name}
            </span>
            <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-[0.02em] uppercase">
              The Passion Behind Every RC Drive.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#F5F2EC]/80 leading-relaxed max-w-xl">
              Remote-control cars bridge miniature engineering and pure outdoor
              play. {BRAND_CONFIG.name} brings enthusiasts and curious first-time
              drivers closer to machines crafted for real driving feedback.
            </p>
          </div>

          <div className="lg:col-span-6 relative aspect-[4/3] border border-white/15 overflow-hidden bg-[#111111]">
            <Image
              src="/images/categories/monster-trucks.jpg"
              alt="RC Man Karnataka matte charcoal 1/8 monster truck on volcanic rock"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      {/* Introduction + Editable Client History Block */}
      <section className="py-16 sm:py-24 border-b border-[#111111]/10 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
              01 / Introduction
            </span>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold uppercase tracking-tight">
              Built Around Hobby Culture &amp; Motion
            </h2>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-6">
            <p className="text-base sm:text-lg text-[#222222] leading-relaxed">
              {BRAND_CONFIG.name} is dedicated to remote-control automotive
              culture—from rugged off-road bashers and trail crawlers to clean
              street drift and circuit silhouettes.
            </p>
            <p className="text-sm sm:text-base text-[#555555] leading-relaxed">
              Whether it is a weekend trail session with friends, setting up
              cones on smooth asphalt, or picking your very first RC rig, the
              joy comes from tactile steering control and machines that look and
              move like miniature performance vehicles.
            </p>

            <div className="bg-[#F5F2EC] border-l-4 border-[#FF8500] p-6">
              <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.16em] text-[#E52B20] mb-2">
                Karnataka RC Community
              </p>
              <p className="text-sm text-[#333333] leading-relaxed">
                From hobby-grade monster trucks and scale crawlers to street drift
                and construction rigs, {BRAND_CONFIG.name} supports drivers across
                Karnataka with direct guidance and WhatsApp ordering.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The RC Car Hobby & Driving Experiences */}
      <section className="py-16 sm:py-24 bg-[#F5F2EC] border-b border-[#111111]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
            <div className="lg:col-span-6 relative aspect-[4/3] border border-[#111111]/15 overflow-hidden bg-[#111111]">
              <Image
                src="/images/categories/crawlers.jpg"
                alt="1/10 scale 4x4 RC crawler navigating mossy trail rocks"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="lg:col-span-6">
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
                02 / The RC Car Hobby
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold uppercase tracking-tight">
                Different Terrains. Different Thrills.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#444444] leading-relaxed">
                No single RC car fits every driver. That is why our storefront
                separates models by driving discipline—helping you match wheel
                travel, ground clearance, and body style to where you actually
                love to drive.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DRIVING_EXPERIENCES.map((exp, idx) => (
              <div
                key={exp.title}
                className="bg-white border border-[#111111]/12 p-7 flex flex-col justify-between gap-4"
              >
                <span className="font-[family-name:var(--font-ibm-plex-mono)] text-xs text-[#E52B20]">
                  EXPERIENCE 0{idx + 1}
                </span>
                <div>
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase tracking-tight">
                    {exp.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#555555] leading-relaxed">
                    {exp.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Collections Strip */}
      <section className="py-16 sm:py-24 bg-[#111111] text-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] block mb-3">
                03 / Product Collections
              </span>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-bold uppercase tracking-tight">
                Eight Ways to Drive
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-[#E52B20] hover:bg-[#FF8500] text-white px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors w-fit"
            >
              <span>Shop All Models</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/collections/${cat.slug}`}
                className="group border border-white/15 hover:border-[#FF8500] p-6 bg-[#171717] transition-colors flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#929292]">
                    {cat.accentLabel}
                  </span>
                  <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase group-hover:text-[#FF8500] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#929292] leading-relaxed">
                    {cat.tagline}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.14em] text-white">
                  <span>View Collection</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E52B20]" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Philosophy & Instagram Community */}
      <section className="py-16 sm:py-24 bg-white text-[#111111]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#E52B20] block mb-3">
              04 / Philosophy &amp; Community
            </span>
            <h2 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-6xl leading-[0.94] uppercase">
              Small Machines. Big Community.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#444444] leading-relaxed max-w-2xl">
              Our goal is straightforward: present remote-control cars with the
              same visual respect and clarity as full-size performance machines,
              and make starting an enquiry via WhatsApp effortless.
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#F5F2EC] border border-[#111111]/12 p-7 sm:p-8">
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.18em] text-[#E52B20]">
              Instagram Community
            </p>
            <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase">
              {BRAND_CONFIG.social.instagramHandle}
            </h3>
            <p className="mt-2 text-sm text-[#555555] leading-relaxed">
              Connect with {BRAND_CONFIG.name} on our official Instagram page
              for drive clips, showcase reels, and community moments.
            </p>
            <a
              href={BRAND_CONFIG.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 bg-[#111111] hover:bg-[#E52B20] text-white px-5 py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Visit Official Instagram</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
