import type { Metadata } from "next";
import { OfferPageClient } from "@/components/offers/OfferPageClient";

export const metadata: Metadata = {
  title: "Special Offers",
};

export default async function OfferPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <OfferPageClient slug={slug} />;
}
