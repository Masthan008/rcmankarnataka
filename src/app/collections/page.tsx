import type { Metadata } from "next";
import { CollectionsOverviewClient } from "@/components/collections/CollectionsOverviewClient";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Explore eight RC driving and play collections: Monster Trucks, Off-Road Cars, Drift Cars, Racing Cars, Crawlers, Stunt Cars, Construction Toys, and Rally Cars.",
};

export default function CollectionsOverviewPage() {
  return <CollectionsOverviewClient />;
}
