import { Suspense } from "react";
import type { Metadata } from "next";
import { OfferPageClient } from "@/components/offers/OfferPageClient";
import {
  getOfferBySlugServer,
  getPublishedProductRecords,
} from "@/lib/catalog-server";
import { optimizeCloudinaryImageUrl } from "@/lib/cloudinary-media";
import { truncateDescription } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const offer = await getOfferBySlugServer(slug);
  if (!offer) {
    return {
      title: "Special Offers",
      alternates: { canonical: `/offers/${encodeURIComponent(slug)}` },
    };
  }

  const description = truncateDescription(
    offer.subtitle || `${offer.title} — limited-time RC car offer at RC Man Karnataka.`
  );
  const ogImage = offer.imageUrl
    ? optimizeCloudinaryImageUrl(offer.imageUrl, 1200)
    : "/images/editorial/banner.jpg";

  return {
    title: offer.title,
    description,
    alternates: { canonical: `/offers/${encodeURIComponent(offer.slug)}` },
    openGraph: {
      title: `${offer.title} | RC Man Karnataka`,
      description,
      url: `/offers/${encodeURIComponent(offer.slug)}`,
      images: [{ url: ogImage, alt: offer.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${offer.title} | RC Man Karnataka`,
      description,
      images: [ogImage],
    },
  };
}

async function OfferContent({ slug }: { slug: string }) {
  "use cache";
  const [offer, productRecords] = await Promise.all([
    getOfferBySlugServer(slug),
    getPublishedProductRecords(),
  ]);
  return (
    <OfferPageClient
      slug={slug}
      initialOffer={offer}
      initialProducts={productRecords.map((item) => item.product)}
    />
  );
}

export default async function OfferPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Suspense fallback={<OfferPageClient slug={slug} />}>
      <OfferContent slug={slug} />
    </Suspense>
  );
}
