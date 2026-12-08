"use client";

import type { CategorySlug } from "@/types/catalog";
import { useCatalogProducts } from "@/context/CatalogContext";

export function CategoryCount({ slug }: { slug: CategorySlug }) {
  const count = useCatalogProducts().filter((product) => product.category === slug).length;
  return <>{count} Models</>;
}
