"use client";

import type { CategorySlug } from "@/types/catalog";
import { useCatalogCategories, useCatalogProducts } from "@/context/CatalogContext";

export function CategoryCount({ slug }: { slug: CategorySlug }) {
  const count = useCatalogProducts().filter((product) => product.category === slug).length;
  const categories = useCatalogCategories();
  const descendants = new Set([slug]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const category of categories) {
      if (category.parentSlug && descendants.has(category.parentSlug) && !descendants.has(category.slug)) {
        descendants.add(category.slug);
        changed = true;
      }
    }
  }
  const totalCount = useCatalogProducts().filter((product) => descendants.has(product.category)).length;
  return <>{categories.length ? totalCount : count} Models</>;
}
