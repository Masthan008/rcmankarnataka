export type CategorySlug =
  | "monster-trucks"
  | "off-road"
  | "drift-cars"
  | "racing-cars"
  | "crawlers"
  | "stunt-cars"
  | "construction-toys"
  | "rally-cars";

export type AvailabilityStatus = "sample-available" | "sample-unavailable";

export interface ProductSpecs {
  vehicleType: string;
  scale: string;
  driveSystem: string;
  batteryDetails: string;
  controlRange: string;
  topSpeed: string;
  recommendedAge: string;
  chargingTime: string;
  includedAccessories: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: CategorySlug;
  categoryLabel: string;
  vehicleTypeLabel: string;
  price: number;
  originalPrice?: number;
  availability: AvailabilityStatus;
  availabilityLabel: string;
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isSampleListing: boolean;
  images: string[];
  video?: string;
  description: string;
  highlights: string[];
  specs: ProductSpecs;
  createdAt: string;
}

export interface Offer {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  productIds: string[];
  isActive: boolean;
  sortOrder: number;
}

export interface Category {
  slug: CategorySlug;
  name: string;
  shortTitle: string;
  tagline: string;
  description: string;
  editorialIntro: string;
  heroImage: string;
  cardImage: string;
  accentLabel: string;
  terrainFocus: string;
  layoutVariant:
    | "split-brutal"
    | "panoramic-dust"
    | "asphalt-noir"
    | "apex-telemetry"
    | "rock-monolith"
    | "kinetic-angle"
    | "industrial-earth"
    | "rally-gravel";
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  categoryLabel: string;
  price: number;
  image: string;
  quantity: number;
}

/**
 * Future backend integration contracts (Phase 2: Supabase + Cloudinary).
 * Keep UI components consuming these shapes so switching from local demo data
 * to Supabase queries and Cloudinary image URLs requires zero UI rewrites.
 */
export interface CatalogRepository {
  getProducts(): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | null>;
}
