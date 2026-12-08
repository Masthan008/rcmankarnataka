"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Product } from "@/types/catalog";
import { PRODUCTS } from "@/data/products";
import { mapProductRow, type ProductRow } from "@/lib/catalog-shared";
import { createOptionalClient } from "@/lib/supabase/client";

const CatalogContext = createContext<Product[]>(PRODUCTS);
const CatalogLoadingContext = createContext(true);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [loading, setLoading] = useState(true);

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
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("is_published", true)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false });
        if (active && !error && Array.isArray(data) && data.length > 0) {
          setProducts((data as ProductRow[]).map(mapProductRow));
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
      <CatalogContext.Provider value={products}>{children}</CatalogContext.Provider>
    </CatalogLoadingContext.Provider>
  );
}

export function useCatalogProducts() {
  return useContext(CatalogContext);
}

export function useCatalogLoading() {
  return useContext(CatalogLoadingContext);
}
