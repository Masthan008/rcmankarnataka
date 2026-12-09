"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Offer, Product } from "@/types/catalog";
import { PRODUCTS } from "@/data/products";
import { mapProductRow, type ProductRow } from "@/lib/catalog-shared";
import { createOptionalClient } from "@/lib/supabase/client";

const CatalogContext = createContext<Product[]>(PRODUCTS);
const CatalogLoadingContext = createContext(true);
const OffersContext = createContext<Offer[]>([]);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [offers, setOffers] = useState<Offer[]>([]);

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
        const [productResult, offerResult] = await Promise.all([
          supabase
          .from("products")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
          supabase
            .from("offers")
            .select("id, slug, title, subtitle, image_url, product_ids, is_active, sort_order")
            .eq("is_active", true)
            .order("sort_order", { ascending: true })
            .order("updated_at", { ascending: false }),
        ]);
        if (active && !productResult.error && Array.isArray(productResult.data) && productResult.data.length > 0) {
          setProducts((productResult.data as ProductRow[]).map(mapProductRow));
        }
        if (active && !offerResult.error && Array.isArray(offerResult.data)) {
          setOffers(offerResult.data.map((row) => ({
            id: String(row.id),
            slug: String(row.slug),
            title: String(row.title),
            subtitle: String(row.subtitle ?? ""),
            imageUrl: String(row.image_url),
            productIds: Array.isArray(row.product_ids) ? row.product_ids.map(String) : [],
            isActive: Boolean(row.is_active),
            sortOrder: Number(row.sort_order ?? 0),
          })));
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
        <OffersContext.Provider value={offers}>{children}</OffersContext.Provider>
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
