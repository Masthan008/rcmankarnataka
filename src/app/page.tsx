import { Suspense } from "react";
import { HomeClient } from "@/components/home/HomeClient";
import {
  getActiveCategoryRecords,
  getActiveOfferRecords,
  getPublishedProductRecords,
} from "@/lib/catalog-server";

async function HomeContent() {
  "use cache";
  const [productRecords, offerRecords, categoryRecords] = await Promise.all([
    getPublishedProductRecords(),
    getActiveOfferRecords(),
    getActiveCategoryRecords(),
  ]);

  return (
    <HomeClient
      initialProducts={productRecords.map((item) => item.product)}
      initialOffers={offerRecords.map((item) => item.offer)}
      initialCategories={categoryRecords.map((item) => item.category)}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeClient />}>
      <HomeContent />
    </Suspense>
  );
}
