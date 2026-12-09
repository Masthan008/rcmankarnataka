import type { Metadata } from "next";
import { CATEGORIES, getCategoryBySlug } from "@/data/categories";
import { getProductsByCategory } from "@/data/products";
import { CollectionClient } from "@/components/collections/CollectionClient";
import { ManagedCollectionClient } from "@/components/collections/ManagedCollectionClient";

export function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) {
    return { title: "Collections" };
  }
  return {
    title: category.name,
    description: category.description,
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
