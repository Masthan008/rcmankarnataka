import { cacheLife } from "next/cache";
import { CATEGORIES } from "@/data/categories";
import { PRODUCTS } from "@/data/products";
import { mapProductRow, type ProductRow } from "@/lib/catalog-shared";
import type { CatalogCategory, Offer, Product, ProductReview } from "@/types/catalog";

type ProductServerRecord = {
  product: Product;
  updatedAt?: string;
};

type CategoryServerRecord = {
  category: CatalogCategory;
  updatedAt?: string;
};

type OfferServerRecord = {
  offer: Offer;
  updatedAt?: string;
};

function getSupabaseRestConfig(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/+$/, ""), key };
}

async function fetchSupabaseTable<T>(pathAndQuery: string): Promise<T[] | null> {
  const config = getSupabaseRestConfig();
  if (!config) return null;

  try {
    const response = await fetch(`${config.url}/rest/v1/${pathAndQuery}`, {
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
      },
    });
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data) ? (data as T[]) : null;
  } catch {
    return null;
  }
}

export async function getActiveCategoryRecords(): Promise<CategoryServerRecord[]> {
  "use cache";
  cacheLife("minutes");

  const rows = await fetchSupabaseTable<{
    slug: string;
    name: string;
    parent_slug: string | null;
    node_type: CatalogCategory["nodeType"];
    description: string | null;
    image_url: string | null;
    image_fit?: string | null;
    image_position?: string | null;
    is_active: boolean;
    sort_order: number | null;
    updated_at?: string | null;
  }>(
    "categories?select=slug,name,parent_slug,node_type,description,image_url,image_fit,image_position,is_active,sort_order,updated_at&is_active=eq.true&order=sort_order.asc,name.asc"
  );

  if (rows && rows.length > 0) {
    return rows.map((row) => ({
      category: {
        slug: String(row.slug),
        name: String(row.name),
        parentSlug: row.parent_slug == null ? null : String(row.parent_slug),
        nodeType: row.node_type,
        description: String(row.description ?? ""),
        imageUrl: String(row.image_url ?? ""),
        imageFit: row.image_fit === "contain" ? "contain" : "cover",
        imagePosition: (row.image_position ?? "center") as CatalogCategory["imagePosition"],
        isActive: Boolean(row.is_active),
        sortOrder: Number(row.sort_order ?? 0),
      },
      updatedAt: row.updated_at ?? undefined,
    }));
  }

  return CATEGORIES.map((cat, index) => ({
    category: {
      slug: cat.slug,
      name: cat.name,
      parentSlug: null,
      nodeType: "category",
      description: cat.description,
      imageUrl: cat.cardImage,
      imageFit: "cover",
      imagePosition: "center",
      isActive: true,
      sortOrder: index,
    },
  }));
}

export async function getPublishedProductRecords(): Promise<ProductServerRecord[]> {
  "use cache";
  cacheLife("minutes");

  const [productRows, categoryRecords] = await Promise.all([
    fetchSupabaseTable<ProductRow & { updated_at?: string | null }>(
      "products?select=*&is_published=eq.true&order=sort_order.asc,created_at.desc"
    ),
    getActiveCategoryRecords(),
  ]);

  if (productRows && productRows.length > 0) {
    const categoryNames = new Map(
      categoryRecords.map((item) => [item.category.slug, item.category.name])
    );

    return productRows.map((row) => {
      const product = mapProductRow(row);
      return {
        product: {
          ...product,
          categoryLabel: categoryNames.get(row.category_slug) ?? product.categoryLabel,
        },
        updatedAt: row.updated_at ?? row.created_at ?? undefined,
      };
    });
  }

  return PRODUCTS.map((product) => ({ product }));
}

export async function getActiveOfferRecords(): Promise<OfferServerRecord[]> {
  "use cache";
  cacheLife("minutes");

  const rows = await fetchSupabaseTable<{
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    image_url: string;
    image_fit?: string | null;
    image_position?: string | null;
    product_ids: string[] | null;
    is_active: boolean;
    sort_order: number | null;
    offer_kind?: string | null;
    required_quantity?: number | null;
    bundle_price?: number | null;
    updated_at?: string | null;
  }>(
    "offers?select=id,slug,title,subtitle,image_url,image_fit,image_position,product_ids,is_active,sort_order,offer_kind,required_quantity,bundle_price,updated_at&is_active=eq.true&order=sort_order.asc,updated_at.desc"
  );

  if (!rows) return [];

  return rows.map((row) => ({
    offer: {
      id: String(row.id),
      slug: String(row.slug),
      title: String(row.title),
      subtitle: String(row.subtitle ?? ""),
      imageUrl: String(row.image_url),
      imageFit: row.image_fit === "contain" ? "contain" : "cover",
      imagePosition: (row.image_position ?? "center") as Offer["imagePosition"],
      productIds: Array.isArray(row.product_ids) ? row.product_ids.map(String) : [],
      isActive: Boolean(row.is_active),
      sortOrder: Number(row.sort_order ?? 0),
      offerKind: row.offer_kind === "fixed_bundle" ? "fixed_bundle" : "showcase",
      requiredQuantity: Number(row.required_quantity ?? 3),
      bundlePrice: row.bundle_price == null ? null : Number(row.bundle_price),
    },
    updatedAt: row.updated_at ?? undefined,
  }));
}

export async function getProductBySlugServer(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");

  const records = await getPublishedProductRecords();
  return records.find((item) => item.product.slug === slug)?.product ?? null;
}

export async function getCategoryBySlugServer(slug: string): Promise<CatalogCategory | null> {
  "use cache";
  cacheLife("minutes");

  const records = await getActiveCategoryRecords();
  return records.find((item) => item.category.slug === slug)?.category ?? null;
}

export async function getOfferBySlugServer(slug: string): Promise<Offer | null> {
  "use cache";
  cacheLife("minutes");

  const records = await getActiveOfferRecords();
  return records.find((item) => item.offer.slug === slug)?.offer ?? null;
}

export async function getProductReviewsServer(
  productId: string
): Promise<ProductReview[]> {
  "use cache";
  cacheLife("minutes");

  if (!productId) return [];

  const rows = await fetchSupabaseTable<{
    id: string;
    product_id: string;
    author_name: string;
    rating: number;
    title: string | null;
    comment: string | null;
    review_date: string;
    is_published: boolean;
  }>(
    `product_reviews?select=id,product_id,author_name,rating,title,comment,review_date,is_published&product_id=eq.${encodeURIComponent(
      productId
    )}&is_published=eq.true&order=review_date.desc,created_at.desc`
  );

  if (!rows) return [];

  return rows.map((row) => ({
    id: String(row.id),
    productId: String(row.product_id),
    authorName: String(row.author_name),
    rating: Math.max(1, Math.min(5, Number(row.rating ?? 5))),
    title: String(row.title ?? ""),
    comment: String(row.comment ?? ""),
    reviewDate: String(row.review_date),
    isPublished: Boolean(row.is_published),
  }));
}
