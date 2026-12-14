import { Suspense } from "react";
import type { Metadata } from "next";
import { getProductBySlug } from "@/data/products";
import { ProductRoute } from "@/components/product/ProductRoute";
import { getProductBySlugServer } from "@/lib/catalog-server";
import { isProductSoldOut } from "@/lib/catalog-shared";
import { optimizeCloudinaryImageUrl } from "@/lib/cloudinary-media";
import {
  getAbsoluteUrl,
  serializeJsonLd,
  truncateDescription,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const product = (await getProductBySlugServer(slug)) ?? getProductBySlug(slug);
  if (!product) {
    return {
      title: "RC Model",
      robots: { index: false, follow: true },
    };
  }

  const description = truncateDescription(
    product.description || product.subtitle || `${product.name} — ${product.categoryLabel}`
  );
  const coverImage = product.images[0]
    ? optimizeCloudinaryImageUrl(product.images[0], 1200)
    : "/images/editorial/hero.jpg";

  return {
    title: product.name,
    description,
    alternates: {
      canonical: `/product/${encodeURIComponent(product.slug)}`,
    },
    openGraph: {
      type: "website",
      title: `${product.name} | RC Man Karnataka`,
      description,
      url: `/product/${encodeURIComponent(product.slug)}`,
      images: [
        {
          url: coverImage,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | RC Man Karnataka`,
      description,
      images: [coverImage],
    },
  };
}

async function ProductJsonLd({ slug }: { slug: string }) {
  "use cache";
  const product = (await getProductBySlugServer(slug)) ?? getProductBySlug(slug);
  if (!product) return null;

  const productUrl = getAbsoluteUrl(`/product/${encodeURIComponent(product.slug)}`);
  const isSoldOut = isProductSoldOut(product);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: truncateDescription(product.description || product.subtitle, 300),
    image: product.images.map((img) =>
      img.startsWith("http")
        ? optimizeCloudinaryImageUrl(img, 1200)
        : getAbsoluteUrl(img)
    ),
    category: product.categoryLabel,
    brand: {
      "@type": "Brand",
      name: "RC Man Karnataka",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: product.price,
      availability: isSoldOut
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
      seller: {
        "@type": "Organization",
        name: "RC Man Karnataka",
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <>
      <Suspense fallback={null}>
        <ProductJsonLd slug={slug} />
      </Suspense>
      <ProductRoute slug={slug} />
    </>
  );
}
