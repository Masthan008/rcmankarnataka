"use client";
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Check,
  Film,
  ImagePlus,
  LoaderCircle,
  LogOut,
  Plus,
  RotateCcw,
  RotateCw,
  Search,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { createOptionalClient } from "@/lib/supabase/client";
import {
  getCloudinaryVideoRotation,
  isCloudinaryUrl,
  normalizeCloudinaryVideoUrl,
  optimizeCloudinaryImageUrl,
  setCloudinaryVideoRotation,
  stepVideoRotation,
} from "@/lib/cloudinary-media";

type Category = {
  slug: string;
  name: string;
  parent_slug: string | null;
  node_type: "category" | "collection" | "subcollection";
  description: string;
  image_url: string;
  image_fit: "cover" | "contain";
  image_position: "center" | "top" | "bottom" | "left" | "right";
  is_active: boolean;
  sort_order: number;
};
type CategoryForm = Omit<Category, "slug"> & { slug: string; editingSlug?: string };
type ProductTag = "none" | "featured" | "bestseller" | "new_arrival";

type SpecsFields = {
  vehicleType: string;
  scale: string;
  driveSystem: string;
  batteryDetails: string;
  controlRange: string;
  topSpeed: string;
  recommendedAge: string;
  chargingTime: string;
  includedAccessoriesText: string;
  extraSpecs: Record<string, unknown>;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category_slug: string;
  vehicle_type_label: string;
  price: number;
  original_price: number | null;
  availability: "sample-available" | "sample-unavailable";
  availability_label: string;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_sample_listing: boolean;
  is_published: boolean;
  images: string[];
  image_public_ids: string[];
  image_fit: "cover" | "contain";
  image_position: "center" | "top" | "bottom" | "left" | "right";
  video_url: string | null;
  video_public_id: string | null;
  description: string;
  highlights: string[];
  specs: Record<string, unknown>;
  refund_available?: boolean;
  return_window_days?: number;
  shipping_fee?: number;
  dispatch_days_max?: number;
  delivery_days_max?: number;
  created_at: string;
  updated_at: string;
};

type ReviewRow = {
  id: string;
  product_id: string;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  review_date: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

type ReviewForm = Omit<ReviewRow, "id" | "created_at" | "updated_at"> & { id?: string };

type ProductForm = Omit<ProductRow, "id" | "created_at" | "updated_at"> & {
  id?: string;
  highlights_text: string;
  specs_fields: SpecsFields;
};

type OfferRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  image_url: string;
  image_public_id: string;
  image_fit: "cover" | "contain";
  image_position: "center" | "top" | "bottom" | "left" | "right";
  product_ids: string[];
  is_active: boolean;
  sort_order: number;
  offer_kind: "showcase" | "fixed_bundle";
  required_quantity: number;
  bundle_price: number | null;
  created_at: string;
  updated_at: string;
};

type OfferForm = Omit<OfferRow, "id" | "created_at" | "updated_at"> & { id?: string };

const KNOWN_SPEC_KEYS = new Set([
  "vehicleType",
  "scale",
  "driveSystem",
  "batteryDetails",
  "controlRange",
  "topSpeed",
  "recommendedAge",
  "chargingTime",
  "includedAccessories",
]);

function toSpecsFields(rawSpecs: Record<string, unknown> | null | undefined): SpecsFields {
  const s = rawSpecs && typeof rawSpecs === "object" && !Array.isArray(rawSpecs) ? rawSpecs : {};
  const extraSpecs: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(s)) {
    if (!KNOWN_SPEC_KEYS.has(k)) extraSpecs[k] = v;
  }
  const accessories = Array.isArray(s.includedAccessories)
    ? s.includedAccessories.map((item) => String(item ?? "").trim()).filter(Boolean)
    : [];

  return {
    vehicleType: typeof s.vehicleType === "string" ? s.vehicleType : "",
    scale: typeof s.scale === "string" ? s.scale : "",
    driveSystem: typeof s.driveSystem === "string" ? s.driveSystem : "",
    batteryDetails: typeof s.batteryDetails === "string" ? s.batteryDetails : "",
    controlRange: typeof s.controlRange === "string" ? s.controlRange : "",
    topSpeed: typeof s.topSpeed === "string" ? s.topSpeed : "",
    recommendedAge: typeof s.recommendedAge === "string" ? s.recommendedAge : "",
    chargingTime: typeof s.chargingTime === "string" ? s.chargingTime : "",
    includedAccessoriesText: accessories.join("\n"),
    extraSpecs,
  };
}

function fromSpecsFields(fields: SpecsFields): Record<string, unknown> {
  return {
    ...fields.extraSpecs,
    vehicleType: fields.vehicleType.trim(),
    scale: fields.scale.trim(),
    driveSystem: fields.driveSystem.trim(),
    batteryDetails: fields.batteryDetails.trim(),
    controlRange: fields.controlRange.trim(),
    topSpeed: fields.topSpeed.trim(),
    recommendedAge: fields.recommendedAge.trim(),
    chargingTime: fields.chargingTime.trim(),
    includedAccessories: fields.includedAccessoriesText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  };
}

function getActiveTag(row: Pick<ProductForm, "is_featured" | "is_bestseller" | "is_new_arrival">): ProductTag {
  if (row.is_featured) return "featured";
  if (row.is_bestseller) return "bestseller";
  if (row.is_new_arrival) return "new_arrival";
  return "none";
}

function newProduct(categorySlug: string): ProductForm {
  return {
    slug: "",
    name: "",
    subtitle: "",
    category_slug: categorySlug,
    vehicle_type_label: "",
    price: 0,
    original_price: null,
    availability: "sample-available",
    availability_label: "Available",
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_sample_listing: false,
    is_published: true,
    images: [],
    image_public_ids: [],
    image_fit: "cover",
    image_position: "center",
    video_url: null,
    video_public_id: null,
    description: "",
    highlights: [],
    specs: {},
    refund_available: false,
    return_window_days: 7,
    shipping_fee: 0,
    dispatch_days_max: 2,
    delivery_days_max: 7,
    highlights_text: "",
    specs_fields: toSpecsFields(null),
  };
}

function editProduct(product: ProductRow): ProductForm {
  const safeImages = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const safePublicIds = Array.isArray(product.image_public_ids) ? product.image_public_ids : [];
  const activeTag = getActiveTag(product);

  return {
    ...product,
    images: safeImages,
    image_public_ids: safeImages.map((_, idx) => safePublicIds[idx] ?? ""),
    highlights: Array.isArray(product.highlights) ? product.highlights : [],
    // Enforce single active tag on edit load too
    is_featured: activeTag === "featured",
    is_bestseller: activeTag === "bestseller",
    is_new_arrival: activeTag === "new_arrival",
    refund_available: Boolean(product.refund_available ?? false),
    return_window_days: product.return_window_days ?? 7,
    shipping_fee: product.shipping_fee ?? 0,
    dispatch_days_max: product.dispatch_days_max ?? 2,
    delivery_days_max: product.delivery_days_max ?? 7,
    highlights_text: (Array.isArray(product.highlights) ? product.highlights : []).join("\n"),
    specs_fields: toSpecsFields(product.specs),
  };
}


function uploadWithProgress(
  url: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
  extraHeaders?: Record<string, string>
): Promise<{ status: number; json: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    if (extraHeaders) {
      for (const [k, v] of Object.entries(extraHeaders)) {
        xhr.setRequestHeader(k, v);
      }
    }
    if (onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };
    }
    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}") as Record<string, unknown>;
        resolve({ status: xhr.status, json: parsed });
      } catch {
        reject(new Error("Invalid upload server response."));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload. Please check your connection and try again."));
    xhr.ontimeout = () => reject(new Error("Upload timed out. Try a smaller or compressed video file."));
    xhr.send(formData);
  });
}

async function uploadVideoChunked(
  uploadUrl: string,
  file: File,
  signed: { apiKey: string; timestamp: number; folder: string; signature: string },
  onProgress: (percent: number) => void
): Promise<{ status: number; json: Record<string, unknown> }> {
  const CHUNK_SIZE = 6 * 1024 * 1024;
  if (file.size <= CHUNK_SIZE) {
    const body = new FormData();
    body.append("file", file);
    body.append("api_key", signed.apiKey);
    body.append("timestamp", String(signed.timestamp));
    body.append("folder", signed.folder);
    body.append("signature", signed.signature);
    return uploadWithProgress(uploadUrl, body, onProgress);
  }

  const uniqueUploadId = `rcman-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  let start = 0;
  let lastResult: { status: number; json: Record<string, unknown> } = { status: 0, json: {} };

  while (start < file.size) {
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const chunk = file.slice(start, end);
    const body = new FormData();
    body.append("file", chunk, file.name);
    body.append("api_key", signed.apiKey);
    body.append("timestamp", String(signed.timestamp));
    body.append("folder", signed.folder);
    body.append("signature", signed.signature);

    const chunkRange = `bytes ${start}-${end - 1}/${file.size}`;
    lastResult = await uploadWithProgress(
      uploadUrl,
      body,
      (chunkPct) => {
        const uploadedBytes = start + ((end - start) * chunkPct) / 100;
        onProgress(Math.min(99, Math.round((uploadedBytes / file.size) * 100)));
      },
      {
        "X-Unique-Upload-Id": uniqueUploadId,
        "Content-Range": chunkRange,
      }
    );

    if (lastResult.status < 200 || lastResult.status >= 300) {
      return lastResult;
    }
    start = end;
  }

  onProgress(100);
  return lastResult;
}

export function AdminConsole() {
  const supabase = useMemo(() => createOptionalClient(), []);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryForm, setCategoryForm] = useState<CategoryForm | null>(null);
  const [categoryBusy, setCategoryBusy] = useState(false);
  const [categoryImageBusy, setCategoryImageBusy] = useState(false);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [offers, setOffers] = useState<OfferRow[]>([]);
  const [offerForm, setOfferForm] = useState<OfferForm | null>(null);
  const [offerBusy, setOfferBusy] = useState(false);
  const [offerImageBusy, setOfferImageBusy] = useState(false);
  const [offerImageProgress, setOfferImageProgress] = useState<number | null>(null);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [reviewForm, setReviewForm] = useState<ReviewForm | null>(null);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [mediaFilter, setMediaFilter] = useState("all");
  const [form, setForm] = useState<ProductForm | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyCover, setBusyCover] = useState(false);
  const [busyImage, setBusyImage] = useState(false);
  const [busyVideo, setBusyVideo] = useState(false);
  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [imageProgress, setImageProgress] = useState<number | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [loadedVideoUrl, setLoadedVideoUrl] = useState<string | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const offerFormRef = useRef<HTMLFormElement>(null);
  const reviewFormRef = useRef<HTMLFormElement>(null);

  const categoryTreeRows = useMemo(() => {
    const sortSiblings = (items: Category[]) => [...items].sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)
    );
    const ordered: Category[] = [];
    const visit = (parentSlug: string | null) => {
      for (const category of sortSiblings(categories.filter((item) => item.parent_slug === parentSlug))) {
        ordered.push(category);
        visit(category.slug);
      }
    };
    visit(null);
    for (const category of categories) {
      if (!ordered.some((item) => item.slug === category.slug)) ordered.push(category);
    }
    return ordered;
  }, [categories]);

  const publishedCount = useMemo(
    () => products.filter((product) => product.is_published).length,
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const categoryName =
        categories.find((category) => category.slug === product.category_slug)?.name ??
        product.category_slug;
      const matchesSearch =
        !query ||
        [product.name, product.slug, product.subtitle, product.vehicle_type_label, categoryName]
          .some((value) => value?.toLocaleLowerCase().includes(query));
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && product.is_published) ||
        (statusFilter === "draft" && !product.is_published);
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "available" && product.availability === "sample-available") ||
        (stockFilter === "sold-out" && product.availability === "sample-unavailable");
      const matchesCategory =
        categoryFilter === "all" || product.category_slug === categoryFilter;
      const matchesMedia =
        mediaFilter === "all" ||
        (mediaFilter === "video" && Boolean(product.video_url)) ||
        (mediaFilter === "no-video" && !product.video_url);

      return matchesSearch && matchesStatus && matchesStock && matchesCategory && matchesMedia;
    });
  }, [products, categories, productSearch, statusFilter, stockFilter, categoryFilter, mediaFilter]);

  const hasActiveProductFilters =
    productSearch.trim() !== "" ||
    statusFilter !== "all" ||
    stockFilter !== "all" ||
    categoryFilter !== "all" ||
    mediaFilter !== "all";

  const scrollToForm = () => {
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const loadCatalog = useCallback(async (userId: string) => {
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const { data: membership, error: membershipError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userId)
      .maybeSingle();

    if (membershipError) {
      setError("Admin database is not ready. Run the SQL migration and add your account to admin_users.");
      setLoading(false);
      return;
    }
    if (!membership) {
      await supabase.auth.signOut();
      setError("This account is not on the admin allowlist. Add its Supabase user ID to admin_users.");
      setLoading(false);
      return;
    }

    const [categoryResult, productResult, offerResult, reviewResult] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order").order("name"),
      supabase.from("products").select("*").order("updated_at", { ascending: false }),
      supabase.from("offers").select("*").order("updated_at", { ascending: false }),
      supabase.from("product_reviews").select("*").order("review_date", { ascending: false }).order("created_at", { ascending: false }),
    ]);
    if (categoryResult.error || productResult.error) {
      setError(categoryResult.error?.message || productResult.error?.message || "Could not load the catalogue.");
    } else {
      setCategories(categoryResult.data ?? []);
      setProducts((productResult.data ?? []) as ProductRow[]);
    }
    if (offerResult.error) {
      setError("Offer management needs the offers SQL migration. Apply supabase/migrations/202612090001_offers.sql in Supabase.");
      setOffers([]);
    } else {
      setOffers((offerResult.data ?? []) as OfferRow[]);
    }
    if (!reviewResult.error) {
      setReviews((reviewResult.data ?? []) as ReviewRow[]);
    } else {
      setReviews([]);
    }
    setAuthorized(true);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      if (!supabase) {
        if (active) {
          setError("Supabase environment variables are not configured on this deployment.");
          setLoading(false);
        }
        return;
      }
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (user) {
        setEmail(user.email ?? "");
        await loadCatalog(user.id);
      } else {
        setLoading(false);
      }
    };
    void initialize();
    return () => { active = false; };
  }, [loadCatalog, supabase]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) {
      setError("Supabase environment variables are not configured.");
      return;
    }
    setBusy(true);
    setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError || !data.user) {
      setError(authError?.message || "Could not sign in.");
    } else {
      setPassword("");
      await loadCatalog(data.user.id);
    }
    setBusy(false);
  };

  const signOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setAuthorized(false);
    setProducts([]);
    setForm(null);
    setMessage("");
  };

  const updateForm = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  };

  const updateSpecField = <K extends keyof SpecsFields>(key: K, value: SpecsFields[K]) => {
    setForm((current) =>
      current
        ? {
            ...current,
            specs_fields: {
              ...current.specs_fields,
              [key]: value,
            },
          }
        : current
    );
  };

  const selectSingleTag = (tag: ProductTag) => {
    setForm((current) => {
      if (!current) return current;
      const currentTag = getActiveTag(current);
      const nextTag = currentTag === tag && tag !== "none" ? "none" : tag;
      return {
        ...current,
        is_featured: nextTag === "featured",
        is_bestseller: nextTag === "bestseller",
        is_new_arrival: nextTag === "new_arrival",
      };
    });
  };

  const setMediaBusy = (target: "image" | "cover" | "video", active: boolean, progress: number | null) => {
    if (target === "cover") {
      setBusyCover(active);
      setCoverProgress(progress);
    } else if (target === "video") {
      setBusyVideo(active);
      setVideoProgress(progress);
    } else {
      setBusyImage(active);
      setImageProgress(progress);
    }
  };

  const getSignedParams = async (resourceType: "image" | "video") => {
    const signResponse = await fetch("/api/admin/cloudinary-signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceType }),
    });
    const signed = await signResponse.json();
    if (!signResponse.ok) throw new Error(signed.error || "Could not authorize the upload.");
    return signed as {
      apiKey: string;
      timestamp: number;
      folder: string;
      signature: string;
      cloudName: string;
    };
  };

  const uploadGalleryImages = async (files: File[]) => {
    if (files.length === 0) return;
    for (const file of files) {
      const isImageMime = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);
      const isImageExt = /\.(jpe?g|png|webp|avif)$/i.test(file.name);
      if (!isImageMime && !isImageExt) {
        setError("Choose JPG, PNG, WebP, or AVIF images.");
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setError("Images must be smaller than 15 MB.");
        return;
      }
    }

    setError("");
    setMessage("");
    setMediaBusy("image", true, 0);

    try {
      const signed = await getSignedParams("image");
      const perFileProgress = new Array<number>(files.length).fill(0);
      const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`;

      const results = await Promise.all(
        files.map(async (file, idx) => {
          const body = new FormData();
          body.append("file", file);
          body.append("api_key", signed.apiKey);
          body.append("timestamp", String(signed.timestamp));
          body.append("folder", signed.folder);
          body.append("signature", signed.signature);

          const { status, json: asset } = await uploadWithProgress(
            uploadUrl,
            body,
            (pct) => {
              perFileProgress[idx] = pct;
              const totalPct = Math.round(
                perFileProgress.reduce((a, b) => a + b, 0) / files.length
              );
              setImageProgress(totalPct);
            }
          );
          if (status < 200 || status >= 300) {
            const errMsg =
              (asset.error as { message?: string } | undefined)?.message ||
              "Image upload failed.";
            throw new Error(errMsg);
          }
          return {
            secureUrl: String(asset.secure_url ?? ""),
            publicId: String(asset.public_id ?? ""),
          };
        })
      );

      setForm((current) =>
        current
          ? {
              ...current,
              images: [...current.images, ...results.map((r) => r.secureUrl)],
              image_public_ids: [
                ...current.image_public_ids,
                ...results.map((r) => r.publicId),
              ],
            }
          : current
      );
      setMessage(
        results.length === 1
          ? "Image uploaded. Click Save Product to apply changes."
          : `${results.length} images uploaded. Click Save Product to apply changes.`
      );
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setMediaBusy("image", false, null);
    }
  };

  const uploadMedia = async (file: File, target: "cover" | "video") => {
    const resourceType = target === "video" ? "video" : "image";
    const limit = resourceType === "video" ? 100 * 1024 * 1024 : 15 * 1024 * 1024;

    if (resourceType === "video") {
      const isVideoMime = file.type.startsWith("video/");
      const isVideoExt = /\.(mp4|webm|mov|m4v|mkv|avi|3gp|ogv)$/i.test(file.name);
      if (!isVideoMime && !isVideoExt) {
        setError("Choose a valid video file (MP4, WebM, MOV, M4V, MKV, or AVI).");
        return;
      }
      if (file.size > limit) {
        setError("Video files must be 100 MB or smaller.");
        return;
      }
    } else {
      const isImageMime = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);
      const isImageExt = /\.(jpe?g|png|webp|avif)$/i.test(file.name);
      if (!isImageMime && !isImageExt) {
        setError("Choose a JPG, PNG, WebP, or AVIF image.");
        return;
      }
      if (file.size > limit) {
        setError("Images must be smaller than 15 MB.");
        return;
      }
    }

    setError("");
    setMessage("");
    setMediaBusy(target, true, 0);

    try {
      const signed = await getSignedParams(resourceType);
      const uploadUrl = `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/${resourceType}/upload`;

      let result: { status: number; json: Record<string, unknown> };
      if (resourceType === "video") {
        result = await uploadVideoChunked(uploadUrl, file, signed, (pct) =>
          setVideoProgress(pct)
        );
      } else {
        const body = new FormData();
        body.append("file", file);
        body.append("api_key", signed.apiKey);
        body.append("timestamp", String(signed.timestamp));
        body.append("folder", signed.folder);
        body.append("signature", signed.signature);
        result = await uploadWithProgress(uploadUrl, body, (pct) =>
          setCoverProgress(pct)
        );
      }

      if (result.status < 200 || result.status >= 300) {
        const errMsg =
          (result.json.error as { message?: string } | undefined)?.message ||
          "Upload failed.";
        throw new Error(errMsg);
      }

      const secureUrl = String(result.json.secure_url ?? "");
      const publicId = String(result.json.public_id ?? "");
      const format = typeof result.json.format === "string" ? result.json.format : undefined;

      if (resourceType === "video") {
        const playableUrl = normalizeCloudinaryVideoUrl(secureUrl, format);
        setForm((current) =>
          current
            ? {
                ...current,
                video_url: playableUrl,
                video_public_id: publicId,
              }
            : current
        );
        setMessage("Video uploaded. Click Save Product to apply changes.");
      } else {
        setForm((current) => {
          if (!current) return current;
          const restImages = current.images.slice(1);
          const restIds = current.image_public_ids.slice(1);
          return {
            ...current,
            images: [secureUrl, ...restImages],
            image_public_ids: [publicId, ...restIds],
          };
        });
        setMessage("Main cover image updated. Click Save Product to apply changes.");
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Media upload failed.");
    } finally {
      setMediaBusy(target, false, null);
    }
  };

  const makeCoverImage = (index: number) => {
    if (!form || index <= 0 || index >= form.images.length) return;
    const nextImages = [...form.images];
    const [pickedUrl] = nextImages.splice(index, 1);
    nextImages.unshift(pickedUrl);

    const paddedIds = form.images.map((_, idx) => form.image_public_ids[idx] ?? "");
    const [pickedId] = paddedIds.splice(index, 1);
    paddedIds.unshift(pickedId);

    setForm({
      ...form,
      images: nextImages,
      image_public_ids: paddedIds,
    });
    setMessage("Main cover image updated. Click Save Product to save.");
  };

  const removeImage = (index: number) => {
    if (!form) return;
    const nextImages = form.images.filter((_, imageIndex) => imageIndex !== index);
    const nextIds = form.images
      .map((_, idx) => form.image_public_ids[idx] ?? "")
      .filter((_, imageIndex) => imageIndex !== index);
    setForm({
      ...form,
      images: nextImages,
      image_public_ids: nextIds,
    });
  };

  const notifyIndexNow = useCallback((paths: string[]) => {
    void fetch("/api/admin/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls: paths }),
    }).catch(() => {
      // Non-blocking search indexing notification
    });
  }, []);

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form || !supabase) return;
    setBusy(true);
    setError("");
    if (form.images.length === 0) {
      setError("Upload at least a main cover image before saving.");
      setBusy(false);
      return;
    }

    const { id, highlights_text, specs_fields, ...fields } = form;
    const specs = fromSpecsFields(specs_fields);
    const payload = {
      ...fields,
      refund_available: Boolean(fields.refund_available ?? false),
      return_window_days: Math.max(0, Number(fields.return_window_days ?? 7)),
      shipping_fee: Math.max(0, Number(fields.shipping_fee ?? 0)),
      dispatch_days_max: Math.max(0, Number(fields.dispatch_days_max ?? 2)),
      delivery_days_max: Math.max(1, Number(fields.delivery_days_max ?? 7)),
      video_url: fields.video_url?.trim() ? fields.video_url.trim() : null,
      highlights: highlights_text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      specs,
    };

    const result = id
      ? await supabase.from("products").update(payload).eq("id", id)
      : await supabase.from("products").insert(payload);

    if (result.error) {
      setError(result.error.message);
    } else {
      setMessage(id ? "Product changes saved." : "Product added to the catalogue.");
      notifyIndexNow([
        "/",
        "/shop",
        `/product/${encodeURIComponent(fields.slug)}`,
        `/collections/${encodeURIComponent(fields.category_slug)}`,
        "/sitemap.xml",
      ]);
      setForm(null);
      const { data, error: reloadError } = await supabase
        .from("products")
        .select("*")
        .order("updated_at", { ascending: false });
      if (reloadError) setError(reloadError.message);
      else setProducts((data ?? []) as ProductRow[]);
    }
    setBusy(false);
  };

  const startNewOffer = () => {
    setOfferForm({
      slug: "",
      title: "",
      subtitle: "",
      image_url: "",
      image_public_id: "",
      image_fit: "cover",
      image_position: "center",
      product_ids: [],
      is_active: true,
      sort_order: offers.length,
      offer_kind: "showcase",
      required_quantity: 3,
      bundle_price: null,
    });
    requestAnimationFrame(() => offerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const uploadOfferBanner = async (file: File) => {
    if (!offerForm) return;
    const isImageMime = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);
    const isImageExt = /\.(jpe?g|png|webp|avif)$/i.test(file.name);
    if (!isImageMime && !isImageExt) {
      setError("Choose a JPG, PNG, WebP, or AVIF offer banner.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Offer banners must be smaller than 15 MB.");
      return;
    }

    setError("");
    setMessage("");
    setOfferImageBusy(true);
    setOfferImageProgress(0);
    try {
      const signed = await getSignedParams("image");
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", signed.apiKey);
      body.append("timestamp", String(signed.timestamp));
      body.append("folder", signed.folder);
      body.append("signature", signed.signature);
      const { status, json: asset } = await uploadWithProgress(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`,
        body,
        setOfferImageProgress
      );
      if (status < 200 || status >= 300) {
        const reason = (asset.error as { message?: string } | undefined)?.message;
        throw new Error(reason || "Offer banner upload failed.");
      }
      setOfferForm((current) => current ? {
        ...current,
        image_url: String(asset.secure_url ?? ""),
        image_public_id: String(asset.public_id ?? ""),
      } : current);
      setMessage("Offer banner uploaded. Save the offer to publish these changes.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Offer banner upload failed.");
    } finally {
      setOfferImageBusy(false);
      setOfferImageProgress(null);
    }
  };

  const saveOffer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !offerForm) return;
    const slug = offerForm.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (
      !slug || !offerForm.title.trim() || !offerForm.image_url || offerForm.product_ids.length === 0 ||
      (offerForm.offer_kind === "fixed_bundle" &&
        (offerForm.required_quantity < 2 || offerForm.bundle_price == null || offerForm.bundle_price < 0))
    ) {
      setError("Add an offer title, banner, and at least one offered product before saving.");
      return;
    }

    setOfferBusy(true);
    setError("");
    setMessage("");
    const { id, ...fields } = offerForm;
    const payload = {
      ...fields,
      slug,
      title: fields.title.trim(),
      subtitle: fields.subtitle.trim(),
      is_active: false,
      sort_order: Number(fields.sort_order) || 0,
    };
    const savedOffer = id
      ? await supabase.from("offers").update(payload).eq("id", id).select("id").single()
      : await supabase.from("offers").insert(payload).select("id").single();

    if (savedOffer.error || !savedOffer.data) {
      setError(savedOffer.error?.message || "Could not save the offer.");
      setOfferBusy(false);
      return;
    }

    if (offerForm.is_active) {
      const deactivateOthers = await supabase
        .from("offers")
        .update({ is_active: false })
        .neq("id", savedOffer.data.id);
      const activateOffer = deactivateOthers.error
        ? deactivateOthers
        : await supabase.from("offers").update({ is_active: true }).eq("id", savedOffer.data.id);
      if (activateOffer.error) {
        setError(activateOffer.error.message);
        setOfferBusy(false);
        return;
      }
    }

    const { data, error: reloadError } = await supabase
      .from("offers")
      .select("*")
      .order("updated_at", { ascending: false });
    if (reloadError) {
      setError(reloadError.message);
    } else {
      setOffers((data ?? []) as OfferRow[]);
      setOfferForm(null);
      setMessage("Offer saved. Its banner links to the offer page.");
      notifyIndexNow(["/", `/offers/${encodeURIComponent(slug)}`, "/sitemap.xml"]);
    }
    setOfferBusy(false);
  };

  const deleteOffer = async (offer: OfferRow) => {
    if (!supabase || !window.confirm(`Delete the ${offer.title} offer?`)) return;
    const { error: deleteError } = await supabase.from("offers").delete().eq("id", offer.id);
    if (deleteError) setError(deleteError.message);
    else {
      setOffers((current) => current.filter((item) => item.id !== offer.id));
      if (offerForm?.id === offer.id) setOfferForm(null);
      setMessage("Offer removed.");
      notifyIndexNow(["/", `/offers/${encodeURIComponent(offer.slug)}`, "/sitemap.xml"]);
    }
  };

  const startNewCategory = () => {
    setCategoryForm({
      slug: "",
      name: "",
      parent_slug: null,
      node_type: "category",
      description: "",
      image_url: "",
      image_fit: "cover",
      image_position: "center",
      is_active: true,
      sort_order: categories.length,
    });
  };

  const uploadCategoryImage = async (file: File) => {
    if (!categoryForm) return;
    const validMime = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);
    if (!validMime && !/\.(jpe?g|png|webp|avif)$/i.test(file.name)) {
      setError("Choose a JPG, PNG, WebP, or AVIF category image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Category images must be smaller than 15 MB.");
      return;
    }
    setCategoryImageBusy(true);
    setError("");
    try {
      const signed = await getSignedParams("image");
      const body = new FormData();
      body.append("file", file);
      body.append("api_key", signed.apiKey);
      body.append("timestamp", String(signed.timestamp));
      body.append("folder", signed.folder);
      body.append("signature", signed.signature);
      const { status, json: asset } = await uploadWithProgress(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signed.cloudName)}/image/upload`, body
      );
      if (status < 200 || status >= 300) {
        throw new Error((asset.error as { message?: string } | undefined)?.message || "Category image upload failed.");
      }
      setCategoryForm((current) => current ? { ...current, image_url: String(asset.secure_url ?? "") } : current);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Category image upload failed.");
    } finally {
      setCategoryImageBusy(false);
    }
  };

  const saveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !categoryForm) return;
    const slug = categoryForm.editingSlug ?? categoryForm.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const parent = categories.find((category) => category.slug === categoryForm.parent_slug);
    const validHierarchy =
      (categoryForm.node_type === "category" && !categoryForm.parent_slug) ||
      (categoryForm.node_type === "collection" && parent?.node_type === "category") ||
      (categoryForm.node_type === "subcollection" && parent?.node_type === "collection");
    if (!slug || !categoryForm.name.trim() || !validHierarchy) {
      setError("Enter a name and choose a valid parent for this category, collection, or subcollection.");
      return;
    }
    if (!categoryForm.is_active) {
      const descendants = new Set([slug]);
      let hasActiveChild = false;
      let changed = true;
      while (changed) {
        changed = false;
        for (const item of categories) {
          if (item.parent_slug && descendants.has(item.parent_slug) && !descendants.has(item.slug)) {
            descendants.add(item.slug);
            if (item.is_active) hasActiveChild = true;
            changed = true;
          }
        }
      }
      if (hasActiveChild) {
        setError("Hide child collections and subcollections before hiding their parent.");
        return;
      }
    }
    setCategoryBusy(true);
    setError("");
    const payload = {
      slug,
      name: categoryForm.name.trim(),
      parent_slug: categoryForm.parent_slug,
      node_type: categoryForm.node_type,
      description: categoryForm.description.trim(),
      image_url: categoryForm.image_url,
      image_fit: categoryForm.image_fit,
      image_position: categoryForm.image_position,
      is_active: categoryForm.is_active,
      sort_order: Number(categoryForm.sort_order) || 0,
    };
    const result = categoryForm.editingSlug
      ? await supabase.from("categories").update(payload).eq("slug", categoryForm.editingSlug)
      : await supabase.from("categories").insert(payload);
    if (result.error) {
      setError(result.error.message);
      setCategoryBusy(false);
      return;
    }
    const { data, error: reloadError } = await supabase
      .from("categories").select("*").order("sort_order").order("name");
    if (reloadError) setError(reloadError.message);
    else {
      setCategories((data ?? []) as Category[]);
      setCategoryForm(null);
      setMessage(categoryForm.editingSlug ? "Taxonomy item updated." : "Taxonomy item added.");
      notifyIndexNow([
        "/",
        "/collections",
        `/collections/${encodeURIComponent(slug)}`,
        "/sitemap.xml",
      ]);
    }
    setCategoryBusy(false);
  };

  const deleteCategory = async (category: Category) => {
    if (!supabase || !window.confirm(`Delete ${category.name}?`)) return;
    const [{ data: child }, { data: assignedProduct }] = await Promise.all([
      supabase.from("categories").select("slug").eq("parent_slug", category.slug).limit(1).maybeSingle(),
      supabase.from("products").select("id").eq("category_slug", category.slug).limit(1).maybeSingle(),
    ]);
    if (child || assignedProduct) {
      setError("Move its child collections and products before deleting this item.");
      return;
    }
    const { error: deleteError } = await supabase.from("categories").delete().eq("slug", category.slug);
    if (deleteError) setError(deleteError.message);
    else {
      setCategories((current) => current.filter((item) => item.slug !== category.slug));
      setMessage("Taxonomy item deleted.");
      notifyIndexNow([
        "/",
        "/collections",
        `/collections/${encodeURIComponent(category.slug)}`,
        "/sitemap.xml",
      ]);
    }
  };

  const deleteProduct = async (product: ProductRow) => {
    if (!supabase || !window.confirm(`Delete ${product.name} from the catalogue?`)) return;
    const { error: deleteError } = await supabase.from("products").delete().eq("id", product.id);
    if (deleteError) setError(deleteError.message);
    else {
      setProducts((current) => current.filter((item) => item.id !== product.id));
      if (form?.id === product.id) setForm(null);
      setMessage("Product removed from the catalogue.");
      notifyIndexNow([
        "/",
        "/shop",
        `/product/${encodeURIComponent(product.slug)}`,
        "/sitemap.xml",
      ]);
    }
  };

  const startNewReview = () => {
    const defaultProductId = form?.id ?? products[0]?.id ?? "";
    setReviewForm({
      product_id: defaultProductId,
      author_name: "",
      rating: 5,
      title: "",
      comment: "",
      review_date: new Date().toISOString().slice(0, 10),
      is_published: true,
    });
    requestAnimationFrame(() => reviewFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const saveReview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !reviewForm) return;
    if (!reviewForm.product_id || !reviewForm.author_name.trim()) {
      setError("Select a product and enter the reviewer name.");
      return;
    }
    setReviewBusy(true);
    setError("");
    const payload = {
      product_id: reviewForm.product_id,
      author_name: reviewForm.author_name.trim(),
      rating: Math.max(1, Math.min(5, Number(reviewForm.rating) || 5)),
      title: reviewForm.title.trim(),
      comment: reviewForm.comment.trim(),
      review_date: reviewForm.review_date || new Date().toISOString().slice(0, 10),
      is_published: reviewForm.is_published,
    };
    const result = reviewForm.id
      ? await supabase.from("product_reviews").update(payload).eq("id", reviewForm.id)
      : await supabase.from("product_reviews").insert(payload);

    if (result.error) {
      setError(result.error.message);
      setReviewBusy(false);
      return;
    }
    const { data, error: reloadError } = await supabase
      .from("product_reviews")
      .select("*")
      .order("review_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (reloadError) {
      setError(reloadError.message);
    } else {
      const reviewedProduct = products.find((p) => p.id === payload.product_id);
      setReviews((data ?? []) as ReviewRow[]);
      setReviewForm(null);
      setMessage("Customer review saved.");
      if (reviewedProduct) {
        notifyIndexNow([`/product/${encodeURIComponent(reviewedProduct.slug)}`, "/sitemap.xml"]);
      }
    }
    setReviewBusy(false);
  };

  const deleteReview = async (review: ReviewRow) => {
    if (!supabase || !window.confirm(`Delete review by ${review.author_name}?`)) return;
    const { error: deleteError } = await supabase.from("product_reviews").delete().eq("id", review.id);
    if (deleteError) setError(deleteError.message);
    else {
      const reviewedProduct = products.find((p) => p.id === review.product_id);
      setReviews((current) => current.filter((item) => item.id !== review.id));
      if (reviewForm?.id === review.id) setReviewForm(null);
      setMessage("Customer review deleted.");
      if (reviewedProduct) {
        notifyIndexNow([`/product/${encodeURIComponent(reviewedProduct.slug)}`]);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] text-white grid place-items-center">
        <LoaderCircle className="w-7 h-7 animate-spin text-[#FF8500]" />
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center px-4 py-12">
        <form onSubmit={signIn} className="w-full max-w-md border border-white/15 bg-[#111111] p-7 sm:p-9">
          <Link href="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#FF8500] hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Storefront
          </Link>
          <p className="mt-9 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[#FF8500]">
            RC Man Karnataka
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-bebas-neue)] text-5xl uppercase">Admin Sign In</h1>
          <p className="mt-2 text-sm text-white/55">Sign in with the owner account created in Supabase Auth.</p>
          {error && <p role="alert" className="mt-5 border border-red-400/30 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
          <label className="mt-6 block text-[10px] uppercase tracking-widest text-white/55">
            Owner email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-black px-3.5 py-3 text-sm text-white outline-none focus:border-[#FF8500]"
            />
          </label>
          <label className="mt-4 block text-[10px] uppercase tracking-widest text-white/55">
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-black px-3.5 py-3 text-sm text-white outline-none focus:border-[#FF8500]"
            />
          </label>
          <button
            disabled={busy}
            className="mt-6 w-full bg-[#E52B20] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#FF8500] disabled:opacity-50"
          >
            {busy ? "Signing in…" : "Sign In"}
          </button>
          <p className="mt-4 text-xs leading-relaxed text-white/40">
            Admin access is limited to the account added to the admin_users table.
          </p>
        </form>
      </div>
    );
  }

  const activeTag: ProductTag = form ? getActiveTag(form) : "none";
  const coverImage = form?.images[0] ?? null;

  return (
    <div className="min-h-screen bg-[#F5F2EC] text-[#111111]">
      <header className="border-b border-white/10 bg-[#080808] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div>
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.2em] text-[#FF8500]">
              RC Man Karnataka
            </p>
            <h1 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold uppercase">
              Catalogue Admin
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-white/55 sm:inline">{email}</span>
            <Link
              href="/"
              className="border border-white/20 px-3 py-2 text-[10px] uppercase tracking-wider hover:border-white"
            >
              Storefront
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 border border-white/20 px-3 py-2 text-[10px] uppercase tracking-wider hover:border-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="border border-black/10 bg-white p-4">
            <p className="text-[10px] uppercase tracking-widest text-black/50">Catalogue items</p>
            <p className="mt-1 text-2xl font-bold">{products.length}</p>
          </div>
          <div className="border border-black/10 bg-white p-4">
            <p className="text-[10px] uppercase tracking-widest text-black/50">Published</p>
            <p className="mt-1 text-2xl font-bold">{publishedCount}</p>
          </div>
          <div className="col-span-2 border border-black/10 bg-white p-4 sm:col-span-1">
            <p className="text-[10px] uppercase tracking-widest text-black/50">Product media</p>
            <p className="mt-1 text-sm font-semibold">Images &amp; Videos Ready</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-5 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        {message && (
          <div role="status" className="mb-5 flex items-center gap-2 border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900">
            <Check className="h-4 w-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase">Products</h2>
            <p className="mt-1 text-sm text-black/55">
              Edit catalogue details, main cover image, manual specifications, single tag, and product video.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setError("");
              setMessage("");
              setForm(newProduct(categories[0]?.slug ?? "monster-trucks"));
              scrollToForm();
            }}
            className="inline-flex items-center gap-2 bg-[#111111] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>

        {form && (
          <form ref={formRef} onSubmit={saveProduct} className="mb-8 border border-black/15 bg-white p-4 sm:p-7 scroll-mt-6">
            <div className="mb-6 flex items-center justify-between gap-4 border-b border-black/10 pb-4">
              <div>
                <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-widest text-[#E52B20]">
                  {form.id ? `Editing · ${form.name || form.slug}` : "New listing"}
                </p>
                <h3 className="mt-1 text-xl font-bold">Product details</h3>
              </div>
              <button
                type="button"
                onClick={() => setForm(null)}
                aria-label="Close product form"
                className="p-2 hover:bg-black/5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Top Main Cover Image Banner + Core Identity */}
            <div className="mb-6 grid gap-6 border border-black/10 bg-[#F5F2EC]/60 p-4 lg:grid-cols-12 items-center">
              <div className="lg:col-span-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-black/60">
                  Main Cover Image
                </p>
                <div className="relative aspect-[4/3] w-full overflow-hidden border border-black/15 bg-[#ECE8DF]">
                  {form.availability === "sample-unavailable" ? (
                    <div className="grid h-full place-items-center bg-[#0D0D0D] p-4 text-center">
                      <div>
                        <span className="inline-block border-2 border-[#E52B20] bg-[#E52B20]/15 px-3 py-1 font-[family-name:var(--font-bebas-neue)] text-2xl tracking-wider text-white uppercase">
                          Sold Out
                        </span>
                        <p className="mt-1.5 text-[10px] uppercase tracking-wider text-white/60">
                          Cover blanked until restocked
                        </p>
                      </div>
                    </div>
                  ) : coverImage ? (
                    <img
                      src={optimizeCloudinaryImageUrl(coverImage, 800)}
                      alt={form.name ? `${form.name} main cover` : "Main cover image"}
                      className="h-full w-full"
                      style={{ objectFit: form.image_fit, objectPosition: form.image_position }}
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-center p-4 text-xs text-black/45">
                      No main cover image selected
                    </div>
                  )}
                  {coverImage && form.availability !== "sample-unavailable" && (
                    <span className="absolute left-2 top-2 bg-[#111111] px-2 py-0.5 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-wider text-white">
                      Main Cover
                    </span>
                  )}
                </div>
                <ImageAdjustControls
                  fit={form.image_fit}
                  position={form.image_position}
                  onFitChange={(value) => updateForm("image_fit", value)}
                  onPositionChange={(value) => updateForm("image_position", value)}
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111111] px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>
                      {busyCover
                        ? `Uploading… ${coverProgress ?? 0}%`
                        : coverImage
                        ? "Replace Cover Image"
                        : "Upload Cover Image"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="sr-only"
                      disabled={busyCover}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) void uploadMedia(file, "cover");
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
                <Field label="Product name" value={form.name} onChange={(value) => updateForm("name", value)} required />
                <Field
                  label="URL slug"
                  value={form.slug}
                  onChange={(value) => updateForm("slug", value.toLowerCase().replace(/\s+/g, "-"))}
                  required
                />
                <Field label="Subtitle" value={form.subtitle} onChange={(value) => updateForm("subtitle", value)} />
                <label className="block text-[10px] uppercase tracking-wider text-black/55">
                  Category
                  <select
                    value={form.category_slug}
                    onChange={(event) => updateForm("category_slug", event.target.value)}
                    className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm text-black"
                  >
                    {categories.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.parent_slug ? `${categories.find((parent) => parent.slug === category.parent_slug)?.name ?? ""} / ` : ""}{category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Field label="Vehicle type" value={form.vehicle_type_label} onChange={(value) => updateForm("vehicle_type_label", value)} />
              <Field label="Price (₹)" type="number" min="0" value={String(form.price)} onChange={(value) => updateForm("price", Number(value))} required />
              <Field
                label="Original price (₹)"
                type="number"
                min="0"
                value={form.original_price == null ? "" : String(form.original_price)}
                onChange={(value) => updateForm("original_price", value === "" ? null : Number(value))}
              />
              <div className="block text-[10px] uppercase tracking-wider text-black/55">
                Stock Status (Sold Out Tag)
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((current) =>
                        current
                          ? {
                              ...current,
                              availability: "sample-available",
                              availability_label: "Available",
                            }
                          : current
                      )
                    }
                    className={`border py-3 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                      form.availability === "sample-available"
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-black/15 bg-white text-black/75 hover:border-black"
                    }`}
                  >
                    In Stock
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((current) =>
                        current
                          ? {
                              ...current,
                              availability: "sample-unavailable",
                              availability_label: "Sold Out",
                            }
                          : current
                      )
                    }
                    className={`border py-3 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                      form.availability === "sample-unavailable"
                        ? "border-[#E52B20] bg-[#E52B20] text-white"
                        : "border-black/15 bg-white text-black/75 hover:border-[#E52B20]"
                    }`}
                  >
                    Sold Out
                  </button>
                </div>
              </div>
              <Field label="Availability label" value={form.availability_label} onChange={(value) => updateForm("availability_label", value)} />
            </div>

            <label className="mt-4 block text-[10px] uppercase tracking-wider text-black/55">
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(event) => updateForm("description", event.target.value)}
                className="mt-2 w-full border border-black/15 px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
              />
            </label>

            <label className="mt-4 block text-[10px] uppercase tracking-wider text-black/55">
              Highlights <span className="normal-case tracking-normal">(one per line)</span>
              <textarea
                rows={3}
                value={form.highlights_text}
                onChange={(event) => updateForm("highlights_text", event.target.value)}
                className="mt-2 w-full border border-black/15 px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
              />
            </label>

            {/* Manual Technical Specifications Form Fields (replaces JSON textarea) */}
            <fieldset className="mt-6 border border-black/12 bg-[#F5F2EC]/45 p-4 sm:p-5">
              <legend className="px-2 font-[family-name:var(--font-ibm-plex-mono)] text-[11px] font-semibold uppercase tracking-wider text-black">
                Technical Specifications (Manual Entry)
              </legend>
              <p className="mb-4 text-xs text-black/55">
                Type each specification directly below—no JSON formatting required.
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Field
                  label="RC Vehicle Type"
                  placeholder="e.g. RC Monster Truck"
                  value={form.specs_fields.vehicleType}
                  onChange={(value) => updateSpecField("vehicleType", value)}
                />
                <Field
                  label="Scale"
                  placeholder="e.g. 1/8 Scale"
                  value={form.specs_fields.scale}
                  onChange={(value) => updateSpecField("scale", value)}
                />
                <Field
                  label="Drive System"
                  placeholder="e.g. 4WD Shaft Drive"
                  value={form.specs_fields.driveSystem}
                  onChange={(value) => updateSpecField("driveSystem", value)}
                />
                <Field
                  label="Battery Details"
                  placeholder="e.g. 2S 7.4V 3000mAh LiPo"
                  value={form.specs_fields.batteryDetails}
                  onChange={(value) => updateSpecField("batteryDetails", value)}
                />
                <Field
                  label="Control Range"
                  placeholder="e.g. Up to 120 meters"
                  value={form.specs_fields.controlRange}
                  onChange={(value) => updateSpecField("controlRange", value)}
                />
                <Field
                  label="Top Speed"
                  placeholder="e.g. 45 km/h"
                  value={form.specs_fields.topSpeed}
                  onChange={(value) => updateSpecField("topSpeed", value)}
                />
                <Field
                  label="Recommended Age"
                  placeholder="e.g. 14+ years"
                  value={form.specs_fields.recommendedAge}
                  onChange={(value) => updateSpecField("recommendedAge", value)}
                />
                <Field
                  label="Charging Time"
                  placeholder="e.g. 120–150 minutes"
                  value={form.specs_fields.chargingTime}
                  onChange={(value) => updateSpecField("chargingTime", value)}
                />
              </div>
              <label className="mt-4 block text-[10px] uppercase tracking-wider text-black/55">
                Included Accessories <span className="normal-case tracking-normal">(one per line)</span>
                <textarea
                  rows={3}
                  placeholder={"2.4GHz Transmitter\nRechargeable Battery & USB Charger\nUser Manual"}
                  value={form.specs_fields.includedAccessoriesText}
                  onChange={(event) => updateSpecField("includedAccessoriesText", event.target.value)}
                  className="mt-2 w-full border border-black/15 bg-white px-3 py-2.5 text-sm text-black outline-none focus:border-[#E52B20]"
                />
              </label>
            </fieldset>

            {/* Gallery Images & Video Upload */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <section className="border border-black/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold">Gallery images</h4>
                    <p className="mt-1 text-xs text-black/50">
                      JPG, PNG, WebP or AVIF · up to 15 MB each. First image is Main Cover.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 bg-[#111111] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">
                    <ImagePlus className="h-4 w-4" />
                    {busyImage ? `Uploading… ${imageProgress ?? 0}%` : "Add Images"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      multiple
                      className="sr-only"
                      disabled={busyImage}
                      onChange={(event) => {
                        const files = Array.from(event.target.files ?? []);
                        event.target.value = "";
                        void uploadGalleryImages(files);
                      }}
                    />
                  </label>
                </div>

                {form.images.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {form.images.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className={`relative aspect-[4/3] bg-black/5 border-2 ${
                          index === 0 ? "border-[#E52B20]" : "border-black/10"
                        }`}
                      >
                        <img
                          src={optimizeCloudinaryImageUrl(image, 400)}
                          alt={`Product image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        {index === 0 ? (
                          <span className="absolute left-1 top-1 bg-[#E52B20] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => makeCoverImage(index)}
                            className="absolute left-1 bottom-1 inline-flex items-center gap-1 bg-black/80 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20] cursor-pointer"
                          >
                            <Star className="h-2.5 w-2.5" /> Make Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          aria-label={`Remove image ${index + 1}`}
                          className="absolute right-1 top-1 bg-black/80 p-1 text-white hover:bg-[#E52B20] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-black/45">No images uploaded yet.</p>
                )}
              </section>

              <section className="border border-black/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold">Product video</h4>
                    <p className="mt-1 text-xs text-black/50">
                      MP4, WebM, MOV, M4V or MKV · up to 100 MB (auto-converted for web playback)
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 bg-[#111111] px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">
                    <Upload className="h-4 w-4" />
                    {busyVideo
                      ? `Uploading… ${videoProgress ?? 0}%`
                      : form.video_url
                      ? "Replace video"
                      : "Upload video"}
                    <input
                      type="file"
                      accept="video/*,.mp4,.mov,.webm,.m4v,.mkv,.avi"
                      className="sr-only"
                      disabled={busyVideo}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) void uploadMedia(file, "video");
                      }}
                    />
                  </label>
                </div>

                {busyVideo && videoProgress !== null && (
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] font-[family-name:var(--font-ibm-plex-mono)] text-black/70 mb-1">
                      <span>Uploading…</span>
                      <span>{videoProgress}%</span>
                    </div>
                    <div className="h-2 w-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full bg-[#E52B20] transition-all duration-150"
                        style={{ width: `${videoProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {form.video_url ? (
                  <div className="mt-4">
                    <div className="relative bg-black">
                      <video
                        key={form.video_url}
                        src={form.video_url}
                        controls
                        preload="metadata"
                        playsInline
                        onLoadedData={() => setLoadedVideoUrl(form.video_url)}
                        onError={() => setLoadedVideoUrl(form.video_url)}
                        className="aspect-video w-full bg-black object-contain"
                      />
                      {loadedVideoUrl !== form.video_url && (
                        <div className="pointer-events-none absolute top-3 right-3 inline-flex items-center gap-1.5 bg-black/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                          <LoaderCircle className="h-3 w-3 animate-spin" />
                          Loading preview…
                        </div>
                      )}
                    </div>

                    {isCloudinaryUrl(form.video_url, "video") && (() => {
                      const currentAngle = getCloudinaryVideoRotation(form.video_url);
                      const applyAngle = (nextAngle: 0 | 90 | 180 | 270) => {
                        if (!form.video_url) return;
                        const updated = setCloudinaryVideoRotation(form.video_url, nextAngle);
                        updateForm("video_url", updated);
                        setMessage(
                          nextAngle === 0
                            ? "Video rotation reset to 0°. Click Save Product to save."
                            : `Video rotated to ${nextAngle}°. Wait for preview to load, then click Save Product.`
                        );
                      };
                      return (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-black/10 bg-[#F5F2EC] p-2.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-black/65">
                            Video orientation: {currentAngle}°
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => applyAngle(stepVideoRotation(currentAngle, -90))}
                              className="inline-flex items-center gap-1 border border-black/15 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#111111] hover:border-[#111111] cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" /> Rotate Left 90°
                            </button>
                            <button
                              type="button"
                              onClick={() => applyAngle(stepVideoRotation(currentAngle, 90))}
                              className="inline-flex items-center gap-1 border border-black/15 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#111111] hover:border-[#111111] cursor-pointer"
                            >
                              <RotateCw className="h-3 w-3" /> Rotate Right 90°
                            </button>
                            <button
                              type="button"
                              onClick={() => applyAngle(stepVideoRotation(currentAngle, 180))}
                              className="border border-black/15 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#111111] hover:border-[#111111] cursor-pointer"
                            >
                              Flip 180°
                            </button>
                            {currentAngle !== 0 && (
                              <button
                                type="button"
                                onClick={() => applyAngle(0)}
                                className="border border-black/15 bg-white px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-black/60 hover:text-black cursor-pointer"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => {
                        updateForm("video_url", null);
                        updateForm("video_public_id", null);
                      }}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-red-700 hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove video from listing
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 flex aspect-video items-center justify-center gap-2 bg-[#111111] text-xs uppercase tracking-widest text-white/50">
                    <Film className="h-5 w-5" /> No video uploaded
                  </div>
                )}
              </section>
            </div>

            {/* Per-Product Shipping & Return Policy */}
            <section className="mt-6 border border-black/10 bg-[#FAF9F6] p-4 sm:p-5">
              <div className="mb-4">
                <h4 className="font-semibold">Shipping &amp; Return Policy (Per Product)</h4>
                <p className="mt-0.5 text-xs text-black/50">
                  Controls whether refund/return is permitted for this model and sets delivery details for Google Merchant listings.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <label className="block text-[10px] uppercase tracking-wider text-black/55">
                  Refund / Return Available
                  <select
                    value={form.refund_available ? "yes" : "no"}
                    onChange={(event) => updateForm("refund_available", event.target.value === "yes")}
                    className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
                  >
                    <option value="no">No — Non-Refundable</option>
                    <option value="yes">Yes — Refund Available</option>
                  </select>
                </label>

                <Field
                  label="Return Window (Days)"
                  type="number"
                  min="0"
                  value={String(form.return_window_days ?? 7)}
                  onChange={(value) =>
                    updateForm("return_window_days", Math.max(0, Number(value) || 0))
                  }
                />

                <Field
                  label="Shipping Fee (INR, 0 = Free)"
                  type="number"
                  min="0"
                  value={String(form.shipping_fee ?? 0)}
                  onChange={(value) =>
                    updateForm("shipping_fee", Math.max(0, Number(value) || 0))
                  }
                />

                <Field
                  label="Max Dispatch Days"
                  type="number"
                  min="0"
                  value={String(form.dispatch_days_max ?? 2)}
                  onChange={(value) =>
                    updateForm("dispatch_days_max", Math.max(0, Number(value) || 0))
                  }
                />

                <Field
                  label="Max Delivery Days"
                  type="number"
                  min="1"
                  value={String(form.delivery_days_max ?? 7)}
                  onChange={(value) =>
                    updateForm("delivery_days_max", Math.max(1, Number(value) || 1))
                  }
                />
              </div>
            </section>

            {/* Visibility + Single-Select Storefront Tag (One at a time) */}
            <div className="mt-6 flex flex-col gap-4 border-t border-black/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs">
                <Toggle
                  label="Published on Storefront"
                  checked={form.is_published}
                  onChange={(value) => updateForm("is_published", value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-wider text-black/55">
                  Product Tag (One at a time):
                </span>
                {(
                  [
                    { id: "none", label: "No Tag" },
                    { id: "featured", label: "Featured" },
                    { id: "bestseller", label: "Bestseller" },
                    { id: "new_arrival", label: "New Arrival" },
                  ] as const
                ).map((tag) => {
                  const selected = activeTag === tag.id;
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => selectSingleTag(tag.id)}
                      aria-pressed={selected}
                      className={`border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                        selected
                          ? tag.id === "none"
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#E52B20] bg-[#E52B20] text-white"
                          : "border-black/15 bg-white text-black/75 hover:border-black"
                      }`}
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setForm(null)}
                className="border border-black/20 px-5 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-black/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={busy || busyCover || busyImage || busyVideo}
                className="inline-flex items-center gap-2 bg-[#E52B20] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#111111] disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {busy ? "Saving…" : "Save Product"}
              </button>
            </div>
          </form>
        )}

        <section
          aria-label="Search and filter products"
          className="mb-3 grid gap-2 border border-black/10 bg-white p-3 sm:grid-cols-2 lg:grid-cols-6"
        >
          <label className="relative sm:col-span-2 lg:col-span-2">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
            <input
              type="search"
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
              placeholder="Search name, slug, type, or category"
              className="w-full border border-black/15 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#E52B20]"
            />
          </label>
          <label>
            <span className="sr-only">Filter by publication status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full border border-black/15 bg-white px-3 py-2.5 text-xs uppercase tracking-wide outline-none focus:border-[#E52B20]"
            >
              <option value="all">All Listings</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by stock status</span>
            <select
              value={stockFilter}
              onChange={(event) => setStockFilter(event.target.value)}
              className="w-full border border-black/15 bg-white px-3 py-2.5 text-xs uppercase tracking-wide outline-none focus:border-[#E52B20]"
            >
              <option value="all">All Stock</option>
              <option value="available">In Stock</option>
              <option value="sold-out">Sold Out</option>
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by category</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="w-full border border-black/15 bg-white px-3 py-2.5 text-xs uppercase tracking-wide outline-none focus:border-[#E52B20]"
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.parent_slug ? `${categories.find((parent) => parent.slug === category.parent_slug)?.name ?? ""} / ` : ""}{category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by video</span>
            <select
              value={mediaFilter}
              onChange={(event) => setMediaFilter(event.target.value)}
              className="w-full border border-black/15 bg-white px-3 py-2.5 text-xs uppercase tracking-wide outline-none focus:border-[#E52B20]"
            >
              <option value="all">All Media</option>
              <option value="video">Has Video</option>
              <option value="no-video">No Video</option>
            </select>
          </label>
          <div className="flex items-center justify-between gap-3 text-xs text-black/55 sm:col-span-2 lg:col-span-6">
            <span>
              Showing {filteredProducts.length} of {products.length} products
            </span>
            {hasActiveProductFilters && (
              <button
                type="button"
                onClick={() => {
                  setProductSearch("");
                  setStatusFilter("all");
                  setStockFilter("all");
                  setCategoryFilter("all");
                  setMediaFilter("all");
                }}
                className="font-semibold uppercase tracking-wider text-[#E52B20] hover:text-[#111111]"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {/* Product List */}
        <div className="overflow-hidden border border-black/10 bg-white">
          {products.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold">No products in the backend yet.</p>
              <p className="mt-1 text-sm text-black/50">
                Add a product here after running the catalogue SQL migration.
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-semibold">No products match these filters.</p>
              <p className="mt-1 text-sm text-black/50">
                Try another search term or clear the current filters.
              </p>
            </div>
          ) : (
            filteredProducts.map((product) => {
              const isEditingThis = form?.id === product.id;
              const tagLabel = product.is_featured
                ? "Featured"
                : product.is_bestseller
                ? "Bestseller"
                : product.is_new_arrival
                ? "New Arrival"
                : null;
              return (
                <article
                  key={product.id}
                  className={`flex flex-col gap-4 border-b border-black/10 p-4 last:border-b-0 sm:flex-row sm:items-center sm:p-5 ${
                    isEditingThis ? "bg-[#FFF8F6] ring-1 ring-inset ring-[#E52B20]" : ""
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="h-16 w-20 shrink-0 bg-black/5 overflow-hidden border border-black/10">
                      {product.availability === "sample-unavailable" ? (
                        <div className="grid h-full place-items-center bg-[#0D0D0D] text-[9px] font-bold uppercase tracking-wider text-[#E52B20]">
                          Sold Out
                        </div>
                      ) : product.images?.[0] ? (
                        <img
                          src={optimizeCloudinaryImageUrl(product.images[0], 320)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center">
                          <ImagePlus className="h-5 w-5 text-black/25" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-semibold">{product.name}</h3>
                        {isEditingThis && (
                          <span className="bg-[#E52B20] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white">
                            Editing
                          </span>
                        )}
                        {product.availability === "sample-unavailable" && (
                          <span className="bg-[#111111] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#FF8500]">
                            Sold Out
                          </span>
                        )}
                        {tagLabel && (
                          <span className="border border-black/15 bg-[#F5F2EC] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-black">
                            {tagLabel}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-black/50">
                        {product.slug} · ₹{product.price.toLocaleString("en-IN")}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-black/45">
                        {categories.find((category) => category.slug === product.category_slug)?.name ??
                          product.category_slug}{" "}
                        · {product.is_published ? "Published" : "Draft"}
                        {product.video_url ? " · Video" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setMessage("");
                        setForm(editProduct(product));
                        scrollToForm();
                      }}
                      className="border border-black/15 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider hover:border-black cursor-pointer"
                    >
                      {isEditingThis ? "Focus Editor" : "Edit"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteProduct(product)}
                      aria-label={`Delete ${product.name}`}
                      className="border border-red-200 px-3 py-2.5 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <section className="mt-10 border border-black/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 p-4 sm:p-6">
            <div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase">Categories &amp; Collections</h2>
              <p className="mt-1 text-sm text-black/55">Build a three-level store tree: category, collection, then subcollection.</p>
            </div>
            <button type="button" onClick={startNewCategory} className="inline-flex items-center gap-2 bg-[#111111] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">
              <Plus className="h-4 w-4" /> Add Category
            </button>
          </div>

          {categoryForm && (
            <form onSubmit={saveCategory} className="border-b border-black/10 bg-[#FAF9F6] p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-semibold uppercase">{categoryForm.editingSlug ? "Edit taxonomy item" : "Add taxonomy item"}</h3>
                <button type="button" onClick={() => setCategoryForm(null)} aria-label="Close category editor" className="p-2 text-black/50 hover:text-black"><X className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block text-[10px] uppercase tracking-wider text-black/55">
                  Type
                  <select
                    value={categoryForm.node_type}
                    disabled={Boolean(categoryForm.editingSlug)}
                    onChange={(event) => {
                      const nodeType = event.target.value as Category["node_type"];
                      const expectedParent = nodeType === "collection" ? "category" : nodeType === "subcollection" ? "collection" : null;
                      const firstParent = expectedParent ? categories.find((category) => category.node_type === expectedParent) : null;
                      setCategoryForm((current) => current ? { ...current, node_type: nodeType, parent_slug: firstParent?.slug ?? null } : current);
                    }}
                    className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm outline-none focus:border-[#E52B20] disabled:bg-black/5"
                  >
                    <option value="category">Category</option>
                    <option value="collection">Collection</option>
                    <option value="subcollection">Subcollection</option>
                  </select>
                </label>
                <Field label="Name" value={categoryForm.name} onChange={(value) => setCategoryForm((current) => current ? { ...current, name: value, ...(current.editingSlug ? {} : { slug: value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }) } : current)} required />
                {categoryForm.editingSlug ? (
                  <div className="text-[10px] uppercase tracking-wider text-black/55">URL slug<p className="mt-2 border border-black/10 bg-black/5 px-3 py-3 text-sm normal-case">{categoryForm.slug}</p></div>
                ) : (
                  <Field label="URL slug" value={categoryForm.slug} onChange={(value) => setCategoryForm((current) => current ? { ...current, slug: value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") } : current)} required />
                )}
                <label className="block text-[10px] uppercase tracking-wider text-black/55">
                  Parent
                  <select
                    value={categoryForm.parent_slug ?? ""}
                    disabled={categoryForm.node_type === "category" || Boolean(categoryForm.editingSlug)}
                    onChange={(event) => setCategoryForm((current) => current ? { ...current, parent_slug: event.target.value || null } : current)}
                    className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm outline-none focus:border-[#E52B20] disabled:bg-black/5"
                  >
                    <option value="">No parent</option>
                    {categories.filter((category) =>
                      category.node_type === (categoryForm.node_type === "collection" ? "category" : "collection") &&
                      category.slug !== categoryForm.editingSlug
                    ).map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <label className="block text-[10px] uppercase tracking-wider text-black/55">
                  Description
                  <textarea value={categoryForm.description} onChange={(event) => setCategoryForm((current) => current ? { ...current, description: event.target.value } : current)} rows={3} className="mt-2 w-full resize-y border border-black/15 bg-white px-3 py-3 text-sm outline-none focus:border-[#E52B20]" />
                </label>
                <div>
                  <p className="mb-2 text-[10px] uppercase tracking-wider text-black/55">Card image</p>
                  <div className="relative aspect-[16/5] overflow-hidden border border-black/15 bg-[#ECE8DF]">
                    {categoryForm.image_url ? <img src={optimizeCloudinaryImageUrl(categoryForm.image_url, 800)} alt="Category preview" className="h-full w-full" style={{ objectFit: categoryForm.image_fit, objectPosition: categoryForm.image_position }} /> : <div className="grid h-full place-items-center text-xs uppercase tracking-wider text-black/40">Optional image</div>}
                  </div>
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-2 bg-[#111111] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">
                    <ImagePlus className="h-4 w-4" /> {categoryImageBusy ? "Uploading…" : "Upload image"}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={categoryImageBusy || categoryBusy} onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void uploadCategoryImage(file); }} />
                  </label>
                  <ImageAdjustControls
                    fit={categoryForm.image_fit}
                    position={categoryForm.image_position}
                    onFitChange={(value) => setCategoryForm((current) => current ? { ...current, image_fit: value } : current)}
                    onPositionChange={(value) => setCategoryForm((current) => current ? { ...current, image_position: value } : current)}
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider"><input type="checkbox" checked={categoryForm.is_active} onChange={(event) => setCategoryForm((current) => current ? { ...current, is_active: event.target.checked } : current)} className="h-4 w-4 accent-[#E52B20]" /> Visible in storefront</label>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setCategoryForm(null)} className="border border-black/20 px-5 py-3 text-xs font-semibold uppercase tracking-wider">Cancel</button>
                  <button type="submit" disabled={categoryBusy || categoryImageBusy} className="bg-[#E52B20] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#111111] disabled:opacity-50">{categoryBusy ? "Saving…" : "Save"}</button>
                </div>
              </div>
            </form>
          )}

          <div className="divide-y divide-black/10">
            {categoryTreeRows.map((category) => (
              <div key={category.slug} className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
                <div className={`min-w-0 flex-1 ${category.node_type === "collection" ? "pl-5" : category.node_type === "subcollection" ? "pl-10" : ""}`}>
                  <p className="truncate text-sm font-semibold">{category.node_type === "collection" ? "↳ " : category.node_type === "subcollection" ? "↳ ↳ " : ""}{category.name}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-black/45">{category.node_type} · /collections/{category.slug}{!category.is_active ? " · Hidden" : ""}</p>
                </div>
                <button type="button" onClick={() => setCategoryForm({ ...category, editingSlug: category.slug })} className="border border-black/15 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider hover:border-black">Edit</button>
                <button type="button" onClick={() => void deleteCategory(category)} aria-label={`Delete ${category.name}`} className="border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 border border-black/10 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 p-4 sm:p-6">
            <div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase">Offers &amp; Banners</h2>
              <p className="mt-1 text-sm text-black/55">Upload a campaign banner and choose the products customers will see when they open it.</p>
            </div>
            <button
              type="button"
              onClick={startNewOffer}
              className="inline-flex items-center gap-2 bg-[#111111] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]"
            >
              <Plus className="h-4 w-4" /> New Offer
            </button>
          </div>

          {offerForm && (
            <form ref={offerFormRef} onSubmit={saveOffer} className="border-b border-black/10 bg-[#FAF9F6] p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-semibold uppercase">{offerForm.id ? "Edit offer" : "Create offer"}</h3>
                <button type="button" onClick={() => setOfferForm(null)} aria-label="Close offer editor" className="p-2 text-black/50 hover:text-black">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <div className="space-y-4">
                  <Field label="Offer title" value={offerForm.title} onChange={(value) => setOfferForm((current) => current ? { ...current, title: value } : current)} required />
                  <Field label="Offer URL slug" value={offerForm.slug} placeholder="summer-sale" onChange={(value) => setOfferForm((current) => current ? { ...current, slug: value.toLowerCase().replace(/[^a-z0-9-]+/g, "-") } : current)} required />
                  <label className="block text-[10px] uppercase tracking-wider text-black/55">
                    Banner copy
                    <textarea
                      value={offerForm.subtitle}
                      onChange={(event) => setOfferForm((current) => current ? { ...current, subtitle: event.target.value } : current)}
                      rows={3}
                      maxLength={220}
                      className="mt-2 w-full resize-y border border-black/15 bg-white px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
                      placeholder="Short offer details customers will see on the banner and offer page"
                    />
                  </label>
                  <label className="block text-[10px] uppercase tracking-wider text-black/55">
                    Offer behavior
                    <select
                      value={offerForm.offer_kind}
                      onChange={(event) => setOfferForm((current) => current ? {
                        ...current,
                        offer_kind: event.target.value as OfferForm["offer_kind"],
                      } : current)}
                      className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
                    >
                      <option value="showcase">Show selected products</option>
                      <option value="fixed_bundle">Fixed-price bundle</option>
                    </select>
                  </label>
                  {offerForm.offer_kind === "fixed_bundle" && (
                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="Required products"
                        type="number"
                        min="2"
                        value={String(offerForm.required_quantity)}
                        onChange={(value) => setOfferForm((current) => current ? { ...current, required_quantity: Math.max(2, Number(value) || 2) } : current)}
                        required
                      />
                      <Field
                        label="Bundle price (₹)"
                        type="number"
                        min="0"
                        value={offerForm.bundle_price == null ? "" : String(offerForm.bundle_price)}
                        onChange={(value) => setOfferForm((current) => current ? { ...current, bundle_price: value === "" ? null : Math.max(0, Number(value)) } : current)}
                        required
                      />
                      <p className="col-span-2 text-[10px] leading-relaxed text-black/50">
                        Customers choose exactly this many eligible products. The offer page adds them to the cart as one bundle at this price.
                      </p>
                    </div>
                  )}
                  <div className="border border-black/10 bg-white p-3">
                    <p className="text-[10px] uppercase tracking-wider text-black/50">Banner redirect link</p>
                    <code className="mt-1 block break-all text-sm text-[#E52B20]">/offers/{offerForm.slug || "offer-slug"}</code>
                    <p className="mt-1 text-[10px] text-black/45">This page displays the banner and the products selected below.</p>
                  </div>
                  <label className="flex items-center gap-3 border border-black/10 bg-white p-3 text-xs font-semibold uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={offerForm.is_active}
                      onChange={(event) => setOfferForm((current) => current ? { ...current, is_active: event.target.checked } : current)}
                      className="h-4 w-4 accent-[#E52B20]"
                    />
                    Show this offer on the home page
                  </label>
                  <p className="text-[10px] text-black/45">Saving this offer as active will turn off any other active offer.</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-[10px] uppercase tracking-wider text-black/55">Offer banner image</p>
                    <div className="relative aspect-[16/8] overflow-hidden border border-black/15 bg-[#ECE8DF]">
                      {offerForm.image_url ? (
                        <img src={optimizeCloudinaryImageUrl(offerForm.image_url, 800)} alt="Offer banner preview" className="h-full w-full" style={{ objectFit: offerForm.image_fit, objectPosition: offerForm.image_position }} />
                      ) : (
                        <div className="grid h-full place-items-center text-xs uppercase tracking-wider text-black/40">Upload a banner image</div>
                      )}
                    </div>
                    <label className="mt-2 inline-flex cursor-pointer items-center gap-2 bg-[#111111] px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20]">
                      <ImagePlus className="h-4 w-4" />
                      {offerImageBusy ? `Uploading ${offerImageProgress ?? 0}%` : offerForm.image_url ? "Replace banner" : "Upload banner"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="sr-only"
                        disabled={offerImageBusy || offerBusy}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = "";
                          if (file) void uploadOfferBanner(file);
                        }}
                      />
                    </label>
                    <ImageAdjustControls
                      fit={offerForm.image_fit}
                      position={offerForm.image_position}
                      onFitChange={(value) => setOfferForm((current) => current ? { ...current, image_fit: value } : current)}
                      onPositionChange={(value) => setOfferForm((current) => current ? { ...current, image_position: value } : current)}
                    />
                  </div>

                  <fieldset className="border border-black/10 bg-white p-3">
                    <legend className="px-1 text-[10px] uppercase tracking-wider text-black/55">Choose offered products ({offerForm.product_ids.length})</legend>
                    <div className="max-h-64 divide-y divide-black/5 overflow-y-auto">
                      {products.filter((product) => product.is_published || offerForm.product_ids.includes(product.id)).map((product) => (
                        <label key={product.id} className="flex cursor-pointer items-center gap-3 py-2 text-xs hover:bg-[#F5F2EC]">
                          <input
                            type="checkbox"
                            checked={offerForm.product_ids.includes(product.id)}
                            onChange={(event) => setOfferForm((current) => current ? {
                              ...current,
                              product_ids: event.target.checked
                                ? [...current.product_ids, product.id]
                                : current.product_ids.filter((id) => id !== product.id),
                            } : current)}
                            className="h-4 w-4 accent-[#E52B20]"
                          />
                          <span className="min-w-0 flex-1 truncate">{product.name}{!product.is_published ? " · Draft" : ""}</span>
                          <span className="shrink-0 text-black/45">₹{product.price.toLocaleString("en-IN")}</span>
                        </label>
                      ))}
                      {products.every((product) => !product.is_published) && (
                        <p className="py-3 text-xs text-black/45">Publish products before adding them to an offer.</p>
                      )}
                    </div>
                  </fieldset>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <button type="button" onClick={() => setOfferForm(null)} className="border border-black/20 px-5 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-black/5">Cancel</button>
                <button type="submit" disabled={offerBusy || offerImageBusy} className="inline-flex items-center gap-2 bg-[#E52B20] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#111111] disabled:opacity-50">
                  <Save className="h-4 w-4" /> {offerBusy ? "Saving offer…" : "Save Offer"}
                </button>
              </div>
            </form>
          )}

          {offers.length === 0 ? (
            <p className="p-6 text-sm text-black/50">No offers added yet. Create an offer to show a campaign banner on the home page.</p>
          ) : (
            <div className="divide-y divide-black/10">
              {offers.map((offer) => (
                <div key={offer.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                  <div className="h-20 w-36 shrink-0 overflow-hidden border border-black/10 bg-[#ECE8DF]">
                    <img src={optimizeCloudinaryImageUrl(offer.image_url, 320)} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{offer.title}</h3>
                      <span className={`px-2 py-1 text-[9px] font-semibold uppercase tracking-wider ${offer.is_active ? "bg-green-100 text-green-800" : "bg-black/5 text-black/55"}`}>
                        {offer.is_active ? "Active" : "Hidden"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-black/50">
                      /offers/{offer.slug} · {offer.product_ids.length} products
                      {offer.offer_kind === "fixed_bundle" && ` · ${offer.required_quantity} for ₹${offer.bundle_price?.toLocaleString("en-IN")}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOfferForm({
                          id: offer.id,
                          slug: offer.slug,
                          title: offer.title,
                          subtitle: offer.subtitle,
                          image_url: offer.image_url,
                          image_public_id: offer.image_public_id,
                          image_fit: offer.image_fit ?? "cover",
                          image_position: offer.image_position ?? "center",
                          product_ids: offer.product_ids ?? [],
                          is_active: offer.is_active,
                          sort_order: offer.sort_order,
                          offer_kind: offer.offer_kind ?? "showcase",
                          required_quantity: offer.required_quantity ?? 3,
                          bundle_price: offer.bundle_price,
                        });
                        requestAnimationFrame(() => offerFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
                      }}
                      className="border border-black/15 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider hover:border-black"
                    >Edit</button>
                    <button type="button" onClick={() => void deleteOffer(offer)} aria-label={`Delete ${offer.title} offer`} className="border border-red-200 px-3 py-2.5 text-red-700 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Customer Reviews Management */}
        <section className="mt-10 border border-black/15 bg-white">
          <div className="flex flex-col gap-3 border-b border-black/10 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold uppercase">
                Customer Reviews
              </h2>
              <p className="mt-1 text-sm text-black/55">
                Record genuine customer feedback and ratings per RC car (updates Product Snippets ratings &amp; review schema automatically).
              </p>
            </div>
            <button
              type="button"
              onClick={startNewReview}
              disabled={products.length === 0}
              className="inline-flex items-center gap-2 bg-[#111111] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#E52B20] disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Review
            </button>
          </div>

          {reviewForm && (
            <form ref={reviewFormRef} onSubmit={saveReview} className="border-b border-black/10 bg-[#FAF9F6] p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="font-semibold uppercase">
                  {reviewForm.id ? "Edit review" : "Record customer review"}
                </h3>
                <button
                  type="button"
                  onClick={() => setReviewForm(null)}
                  aria-label="Close review editor"
                  className="p-2 text-black/50 hover:text-black cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block text-[10px] uppercase tracking-wider text-black/55 sm:col-span-2">
                  Product
                  <select
                    value={reviewForm.product_id}
                    onChange={(event) =>
                      setReviewForm((cur) => cur ? { ...cur, product_id: event.target.value } : cur)
                    }
                    className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
                  >
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                </label>

                <Field
                  label="Customer Name"
                  required
                  placeholder="e.g. Karthik R."
                  value={reviewForm.author_name}
                  onChange={(value) =>
                    setReviewForm((cur) => cur ? { ...cur, author_name: value } : cur)
                  }
                />

                <label className="block text-[10px] uppercase tracking-wider text-black/55">
                  Star Rating
                  <select
                    value={String(reviewForm.rating)}
                    onChange={(event) =>
                      setReviewForm((cur) =>
                        cur ? { ...cur, rating: Number(event.target.value) || 5 } : cur
                      )
                    }
                    className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </label>

                <Field
                  label="Review Headline (optional)"
                  placeholder="e.g. Great torque on rocky trails"
                  value={reviewForm.title}
                  onChange={(value) =>
                    setReviewForm((cur) => cur ? { ...cur, title: value } : cur)
                  }
                />

                <Field
                  label="Review Date"
                  type="date"
                  value={reviewForm.review_date}
                  onChange={(value) =>
                    setReviewForm((cur) => cur ? { ...cur, review_date: value } : cur)
                  }
                />

                <div className="flex items-end pb-2 sm:col-span-2">
                  <Toggle
                    label="Published on product page & Google schema"
                    checked={reviewForm.is_published}
                    onChange={(value) =>
                      setReviewForm((cur) => cur ? { ...cur, is_published: value } : cur)
                    }
                  />
                </div>
              </div>

              <label className="mt-4 block text-[10px] uppercase tracking-wider text-black/55">
                Review Comment
                <textarea
                  rows={3}
                  placeholder="What did the customer say about build quality, battery run-time, or driving performance?"
                  value={reviewForm.comment}
                  onChange={(event) =>
                    setReviewForm((cur) => cur ? { ...cur, comment: event.target.value } : cur)
                  }
                  className="mt-2 w-full border border-black/15 bg-white p-3 text-sm text-black outline-none focus:border-[#E52B20]"
                />
              </label>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewForm(null)}
                  className="border border-black/20 px-4 py-3 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewBusy}
                  className="inline-flex items-center gap-2 bg-[#E52B20] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#111111] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="h-4 w-4" /> {reviewBusy ? "Saving review…" : "Save Review"}
                </button>
              </div>
            </form>
          )}

          {reviews.length === 0 ? (
            <p className="p-6 text-sm text-black/50">
              No reviews recorded yet. Add a verified customer review to display star ratings on the product page and in Google search snippets.
            </p>
          ) : (
            <div className="divide-y divide-black/10">
              {reviews.map((review) => {
                const productName =
                  products.find((p) => p.id === review.product_id)?.name ?? "Unknown product";
                return (
                  <div key={review.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-[#FF8500]">
                          <Star className="h-3 w-3 fill-current" /> {review.rating}/5
                        </span>
                        <h3 className="font-semibold text-sm">{review.author_name}</h3>
                        <span className="text-xs text-black/55">on {productName}</span>
                        <span className={`px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${review.is_published ? "bg-green-100 text-green-800" : "bg-black/5 text-black/55"}`}>
                          {review.is_published ? "Published" : "Hidden"}
                        </span>
                      </div>
                      {(review.title || review.comment) && (
                        <p className="mt-1.5 text-xs text-black/65 line-clamp-2">
                          {review.title ? `${review.title} — ` : ""}{review.comment}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewForm({
                            id: review.id,
                            product_id: review.product_id,
                            author_name: review.author_name,
                            rating: review.rating,
                            title: review.title,
                            comment: review.comment,
                            review_date: review.review_date,
                            is_published: review.is_published,
                          });
                          requestAnimationFrame(() => reviewFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
                        }}
                        className="border border-black/15 px-4 py-2 text-[10px] font-semibold uppercase tracking-wider hover:border-black cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteReview(review)}
                        aria-label={`Delete review by ${review.author_name}`}
                        className="border border-red-200 px-3 py-2 text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <p className="mt-5 text-xs leading-relaxed text-black/45">
          Uploaded media is attached to the product when you save the listing.
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  min,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-[10px] uppercase tracking-wider text-black/55">
      {label}
      <input
        type={type}
        min={min}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border border-black/15 bg-white px-3 py-3 text-sm text-black outline-none focus:border-[#E52B20]"
      />
    </label>
  );
}

function ImageAdjustControls({
  fit,
  position,
  onFitChange,
  onPositionChange,
}: {
  fit: "cover" | "contain";
  position: "center" | "top" | "bottom" | "left" | "right";
  onFitChange: (value: "cover" | "contain") => void;
  onPositionChange: (value: "center" | "top" | "bottom" | "left" | "right") => void;
}) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      <label className="block text-[9px] font-semibold uppercase tracking-wider text-black/50">
        Image fit
        <select value={fit} onChange={(event) => onFitChange(event.target.value as "cover" | "contain")} className="mt-1 w-full border border-black/15 bg-white px-2.5 py-2 text-xs font-normal normal-case text-black outline-none focus:border-[#E52B20]">
          <option value="cover">Fill frame</option>
          <option value="contain">Show full image</option>
        </select>
      </label>
      <label className="block text-[9px] font-semibold uppercase tracking-wider text-black/50">
        Focus position
        <select value={position} onChange={(event) => onPositionChange(event.target.value as "center" | "top" | "bottom" | "left" | "right")} className="mt-1 w-full border border-black/15 bg-white px-2.5 py-2 text-xs font-normal normal-case text-black outline-none focus:border-[#E52B20]">
          <option value="center">Center</option>
          <option value="top">Top</option>
          <option value="bottom">Bottom</option>
          <option value="left">Left</option>
          <option value="right">Right</option>
        </select>
      </label>
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 font-medium">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-[#E52B20]"
      />
      {label}
    </label>
  );
}
