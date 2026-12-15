"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CatalogCategory, Offer, Product, ProductReview } from "@/types/catalog";
import { PRODUCTS } from "@/data/products";
import { mapProductRow, type ProductRow } from "@/lib/catalog-shared";
import { createOptionalClient } from "@/lib/supabase/client";

const CatalogContext = createContext<Product[]>(PRODUCTS);
const CatalogLoadingContext = createContext(true);
const OffersContext = createContext<Offer[]>([]);
const CategoriesContext = createContext<CatalogCategory[]>([]);
const ReviewsContext = createContext<ProductReview[]>([]);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);

  useEffect(() => {
    let active = true;
    const supabase = createOptionalClient();
    if (!supabase) {
      Promise.resolve().then(() => {
        if (active) setLoading(false);
      });
      return () => {
        active = false;
      };
    }

    const load = async () => {
      try {
        const [productResult, offerResult, categoryResult] = await Promise.all([
          supabase
          .from("products")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
          supabase
            .from("offers")
            .select("id, slug, title, subtitle, image_url, image_fit, image_position, product_ids, is_active, sort_order, offer_kind, required_quantity, bundle_price")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
            .order("updated_at", { ascending: false }),
          supabase
            .from("categories")
            .select("slug, name, parent_slug, node_type, description, image_url, image_fit, image_position, is_active, sort_order")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
            .order("name", { ascending: true }),
        ]);
        if (active && !productResult.error && Array.isArray(productResult.data) && productResult.data.length > 0) {
          const categoryNames = new Map(
            (categoryResult.data ?? []).map((category) => [String(category.slug), String(category.name)])
          );
          setProducts((productResult.data as ProductRow[]).map((row) => {
            const product = mapProductRow(row);
            return { ...product, categoryLabel: categoryNames.get(row.category_slug) ?? product.categoryLabel };
          }));
        }
        if (active && !offerResult.error && Array.isArray(offerResult.data)) {
          setOffers(offerResult.data.map((row) => ({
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
          })));
        }
        if (active && !categoryResult.error && Array.isArray(categoryResult.data)) {
          setCategories(categoryResult.data.map((row) => ({
            slug: String(row.slug),
            name: String(row.name),
            parentSlug: row.parent_slug == null ? null : String(row.parent_slug),
            nodeType: row.node_type as CatalogCategory["nodeType"],
            description: String(row.description ?? ""),
            imageUrl: String(row.image_url ?? ""),
            imageFit: row.image_fit === "contain" ? "contain" : "cover",
            imagePosition: (row.image_position ?? "center") as CatalogCategory["imagePosition"],
            isActive: Boolean(row.is_active),
            sortOrder: Number(row.sort_order ?? 0),
          })));
        }

        const reviewResult = await supabase
          .from("product_reviews")
          .select("id, product_id, author_name, rating, title, comment, review_date, is_published")
          .eq("is_published", true)
          .order("review_date", { ascending: false });
        if (active && !reviewResult.error && Array.isArray(reviewResult.data)) {
          setReviews(
            reviewResult.data.map((row) => ({
              id: String(row.id),
              productId: String(row.product_id),
              authorName: String(row.author_name),
              rating: Math.max(1, Math.min(5, Number(row.rating ?? 5))),
              title: String(row.title ?? ""),
              comment: String(row.comment ?? ""),
              reviewDate: String(row.review_date),
              isPublished: Boolean(row.is_published),
            }))
          );
        }
      } catch {
        // Keep local fallback products if Supabase is unreachable
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <CatalogLoadingContext.Provider value={loading}>
      <CatalogContext.Provider value={products}>
        <CategoriesContext.Provider value={categories}>
          <ReviewsContext.Provider value={reviews}>
            <OffersContext.Provider value={offers}>{children}</OffersContext.Provider>
          </ReviewsContext.Provider>
        </CategoriesContext.Provider>
      </CatalogContext.Provider>
    </CatalogLoadingContext.Provider>
  );
}

export function useCatalogProducts() {
  return useContext(CatalogContext);
}

export function useCatalogLoading() {
  return useContext(CatalogLoadingContext);
}

export function useCatalogOffers() {
  return useContext(OffersContext);
}

export function useCatalogCategories() {
  return useContext(CategoriesContext);
}

export function useCatalogReviews() {
  return useContext(ReviewsContext);
}
