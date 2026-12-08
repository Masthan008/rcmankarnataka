import type { Metadata } from "next";
import { getProductBySlug } from "@/data/products";
import { ProductRoute } from "@/components/product/ProductRoute";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "RC Model | RC Man Karnataka" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductRoute slug={slug} />;
}
