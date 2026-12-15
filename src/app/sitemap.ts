import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/data/categories";
import {
  getActiveCategoryRecords,
  getActiveOfferRecords,
  getPublishedProductRecords,
} from "@/lib/catalog-server";
import { getAbsoluteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productRecords, categoryRecords, offerRecords] = await Promise.all([
    getPublishedProductRecords(),
    getActiveCategoryRecords(),
    getActiveOfferRecords(),
  ]);

  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  const pushEntry = (item: MetadataRoute.Sitemap[number]) => {
    if (seen.has(item.url)) return;
    seen.add(item.url);
    entries.push(item);
  };

  pushEntry({
    url: getAbsoluteUrl("/"),
    changeFrequency: "daily",
    priority: 1,
  });
  pushEntry({
    url: getAbsoluteUrl("/shop"),
    changeFrequency: "daily",
    priority: 0.9,
  });
  pushEntry({
    url: getAbsoluteUrl("/collections"),
    changeFrequency: "weekly",
    priority: 0.85,
  });
  pushEntry({
    url: getAbsoluteUrl("/about"),
    changeFrequency: "monthly",
    priority: 0.6,
  });
  pushEntry({
    url: getAbsoluteUrl("/contact"),
    changeFrequency: "monthly",
    priority: 0.6,
  });
  pushEntry({
    url: getAbsoluteUrl("/shipping-returns"),
    changeFrequency: "monthly",
    priority: 0.5,
  });

  for (const cat of CATEGORIES) {
    pushEntry({
      url: getAbsoluteUrl(`/collections/${encodeURIComponent(cat.slug)}`),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const { category, updatedAt } of categoryRecords) {
    pushEntry({
      url: getAbsoluteUrl(`/collections/${encodeURIComponent(category.slug)}`),
      ...(updatedAt ? { lastModified: new Date(updatedAt) } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const { offer, updatedAt } of offerRecords) {
    pushEntry({
      url: getAbsoluteUrl(`/offers/${encodeURIComponent(offer.slug)}`),
      ...(updatedAt ? { lastModified: new Date(updatedAt) } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const { product, updatedAt } of productRecords) {
    pushEntry({
      url: getAbsoluteUrl(`/product/${encodeURIComponent(product.slug)}`),
      ...(updatedAt ? { lastModified: new Date(updatedAt) } : {}),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  return entries;
}
