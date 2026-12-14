import type { Metadata } from "next";
import { CollectionsOverviewClient } from "@/components/collections/CollectionsOverviewClient";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore eight RC driving and play collections: Monster Trucks, Off-Road Cars, Drift Cars, Racing Cars, Crawlers, Stunt Cars, Construction Toys, and Rally Cars.",
  alternates: { canonical: "/collections" },
  openGraph: {
    title: "RC Car Collections | RC Man Karnataka",
    description:
      "Explore Monster Trucks, Off-Road Buggies, Drift Cars, Racing Cars, Crawlers, Stunt Cars, Construction Toys, and Rally Cars.",
    url: "/collections",
  },
};

export default function CollectionsOverviewPage() {
  return <CollectionsOverviewClient />;
}
