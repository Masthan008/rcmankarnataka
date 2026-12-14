import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Shop All RC Cars",
  description:
    "Browse RC Man Karnataka's RC car catalogue across monster trucks, off-road buggies, drift cars, racing cars, crawlers, and stunt rigs.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop All RC Cars | RC Man Karnataka",
    description:
      "Explore RC crawlers, monster trucks, drift cars, off-road buggies, stunt rigs, and RC construction models.",
    url: "/shop",
  },
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-28 pb-20 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.16em]">
          Loading RC Garage...
        </div>
      }
    >
      <ShopClient />
    </Suspense>
  );
}
