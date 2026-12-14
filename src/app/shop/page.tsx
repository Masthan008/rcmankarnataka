import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";
import { getPublishedProductRecords } from "@/lib/catalog-server";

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

async function ShopContent() {
  "use cache";
  const records = await getPublishedProductRecords();
  return <ShopClient initialProducts={records.map((item) => item.product)} />;
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopClient />}>
      <ShopContent />
    </Suspense>
  );
}
