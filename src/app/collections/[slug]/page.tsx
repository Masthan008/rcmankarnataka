import type { Metadata } from "next";
import { CATEGORIES, getCategoryBySlug } from "@/data/categories";
import { getProductsByCategory } from "@/data/products";
import { CollectionClient } from "@/components/collections/CollectionClient";
import { ManagedCollectionClient } from "@/components/collections/ManagedCollectionClient";
import { getCategoryBySlugServer } from "@/lib/catalog-server";
import { optimizeCloudinaryImageUrl } from "@/lib/cloudinary-media";
import { truncateDescription } from "@/lib/seo";

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const staticCategory = getCategoryBySlug(slug);
  const managedCategory = staticCategory
    ? null
    : await getCategoryBySlugServer(slug);

  const name = staticCategory?.name ?? managedCategory?.name;
  const rawDescription =
    staticCategory?.description ?? managedCategory?.description ?? "";
  const rawImage = staticCategory?.cardImage ?? managedCategory?.imageUrl;

  if (!name) {
    return {
      title: "Collections",
      alternates: { canonical: `/collections/${encodeURIComponent(slug)}` },
    };
  }

  const description = truncateDescription(
    rawDescription || `Explore ${name} RC models at RC Man Karnataka.`
  );
  const ogImage = rawImage
    ? optimizeCloudinaryImageUrl(rawImage, 1200)
    : "/images/editorial/banner.jpg";

  return {
    title: name,
    description,
    alternates: { canonical: `/collections/${encodeURIComponent(slug)}` },
    openGraph: {
      title: `${name} | RC Man Karnataka`,
      description,
      url: `/collections/${encodeURIComponent(slug)}`,
      images: [{ url: ogImage, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} | RC Man Karnataka`,
      description,
      images: [ogImage],
    },
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return <ManagedCollectionClient slug={slug} />;
  }

  const products = getProductsByCategory(category.slug);
  return <CollectionClient category={category} products={products} />;
}
