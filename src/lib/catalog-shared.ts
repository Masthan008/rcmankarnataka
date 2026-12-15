import type { CategorySlug, Product, ProductSpecs } from "@/types/catalog";
import { CATEGORIES } from "@/data/categories";

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category_slug: string;
  vehicle_type_label: string;
  price: number;
  original_price: number | null;
  availability: Product["availability"];
  availability_label: string;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_sample_listing: boolean;
  images: string[];
  image_fit?: "cover" | "contain";
  image_position?: "center" | "top" | "bottom" | "left" | "right";
  video_url: string | null;
  description: string;
  highlights: string[];
  specs: ProductSpecs;
  refund_available?: boolean | null;
  return_window_days?: number | null;
  shipping_fee?: number | null;
  dispatch_days_max?: number | null;
  delivery_days_max?: number | null;
  created_at: string;
};

export function getProductTagLabel(
  product: Pick<Product, "isFeatured" | "isBestseller" | "isNewArrival">
): "Featured" | "Bestseller" | "New Arrival" | null {
  if (product.isFeatured) return "Featured";
  if (product.isBestseller) return "Bestseller";
  if (product.isNewArrival) return "New Arrival";
  return null;
}

export function isProductSoldOut(
  product: Pick<Product, "availability" | "availabilityLabel">
): boolean {
  return (
    product.availability === "sample-unavailable" ||
    /sold\s*out/i.test(product.availabilityLabel ?? "")
  );
}

export function cleanAvailabilityLabel(
  rawLabel: string | undefined,
  availability: Product["availability"]
): string {
  const trimmed = (rawLabel ?? "").trim();
  if (availability === "sample-unavailable") {
    return !trimmed || /sample|demo|unavailable/i.test(trimmed)
      ? "Sold Out"
      : trimmed;
  }
  if (!trimmed || /sample|demo/i.test(trimmed)) {
    return "Available";
  }
  return trimmed;
}

export function mapProductRow(row: ProductRow): Product {
  const category = CATEGORIES.find((item) => item.slug === row.category_slug);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category_slug as CategorySlug,
    categoryLabel: category?.name ?? row.category_slug,
    vehicleTypeLabel: row.vehicle_type_label,
    price: row.price,
    ...(row.original_price == null ? {} : { originalPrice: row.original_price }),
    availability: row.availability,
    availabilityLabel: cleanAvailabilityLabel(
      row.availability_label,
      row.availability
    ),
    isFeatured: row.is_featured,
    isBestseller: row.is_bestseller,
    isNewArrival: row.is_new_arrival,
    isSampleListing: false,
    images: row.images ?? [],
    imageFit: row.image_fit ?? "cover",
    imagePosition: row.image_position ?? "center",
    ...(row.video_url ? { video: row.video_url } : {}),
    description: row.description,
    highlights: row.highlights ?? [],
    specs: row.specs,
    refundAvailable: Boolean(row.refund_available ?? false),
    returnWindowDays:
      row.return_window_days == null ? 7 : Number(row.return_window_days),
    shippingFee: row.shipping_fee == null ? 0 : Number(row.shipping_fee),
    dispatchDaysMax:
      row.dispatch_days_max == null ? 2 : Number(row.dispatch_days_max),
    deliveryDaysMax:
      row.delivery_days_max == null ? 7 : Number(row.delivery_days_max),
    createdAt: row.created_at,
  };
}
