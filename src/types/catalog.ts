export type CategorySlug = string;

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
  imageFit?: "cover" | "contain";
  imagePosition?: "center" | "top" | "bottom" | "left" | "right";
  video?: string;
  description: string;
  highlights: string[];
  specs: ProductSpecs;
  refundAvailable?: boolean;
  returnWindowDays?: number;
  shippingFee?: number;
  dispatchDaysMax?: number;
  deliveryDaysMax?: number;
  createdAt: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  reviewDate: string;
  isPublished: boolean;
}

export interface Offer {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageFit?: "cover" | "contain";
  imagePosition?: "center" | "top" | "bottom" | "left" | "right";
  productIds: string[];
  isActive: boolean;
  sortOrder: number;
  offerKind: "showcase" | "fixed_bundle";
  requiredQuantity: number;
  bundlePrice: number | null;
}

export interface CatalogCategory {
  slug: string;
  name: string;
  parentSlug: string | null;
  nodeType: "category" | "collection" | "subcollection";
  description: string;
  imageUrl: string;
  imageFit?: "cover" | "contain";
  imagePosition?: "center" | "top" | "bottom" | "left" | "right";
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
  imageFit?: "cover" | "contain";
  imagePosition?: "center" | "top" | "bottom" | "left" | "right";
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
  imageFit?: "cover" | "contain";
  imagePosition?: "center" | "top" | "bottom" | "left" | "right";
  quantity: number;
  offerSlug?: string;
  offerBundlePrice?: number;
  includedProducts?: string[];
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
