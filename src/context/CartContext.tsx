"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { CartItem, Offer, Product } from "@/types/catalog";
import { isProductSoldOut } from "@/lib/catalog-shared";

const CART_STORAGE_KEY = "rc_man_karnataka_cart_v1";
const CART_EVENT = "rc-man-karnataka-cart-updated";
const EMPTY_CART_SNAPSHOT = "[]";

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  isHydrated: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, quantity?: number) => boolean;
  addOfferBundle: (offer: Offer, products: Product[]) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readRawCartSnapshot(): string {
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY) ?? EMPTY_CART_SNAPSHOT;
  } catch {
    return EMPTY_CART_SNAPSHOT;
  }
}

function parseCartSnapshot(raw: string): CartItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry?.productId === "string" &&
        typeof entry?.name === "string" &&
        typeof entry?.price === "number" &&
        typeof entry?.quantity === "number" &&
        entry.quantity > 0
    );
  } catch {
    return [];
  }
}

function writeCartItems(nextItems: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

function subscribeCart(callback: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CART_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function subscribeNoop(): () => void {
  return () => {};
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const rawSnapshot = useSyncExternalStore(
    subscribeCart,
    readRawCartSnapshot,
    () => EMPTY_CART_SNAPSHOT
  );

  const items = useMemo(() => parseCartSnapshot(rawSnapshot), [rawSnapshot]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((product: Product, quantity = 1): boolean => {
    if (
      product.availability === "sample-unavailable" ||
      /sold\s*out/i.test(product.availabilityLabel ?? "") ||
      quantity <= 0
    ) {
      return false;
    }

    const current = parseCartSnapshot(readRawCartSnapshot());
    const existing = current.find((item) => item.productId === product.id);
    const next = existing
      ? current.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, 20) }
            : item
        )
      : [
          ...current,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            categoryLabel: product.categoryLabel,
            price: product.price,
            image: product.images[0] ?? "/images/products/titan-monster-truck.jpg",
            imageFit: product.imageFit,
            imagePosition: product.imagePosition,
            quantity: Math.min(quantity, 20),
          },
        ];

    writeCartItems(next);
    setIsDrawerOpen(true);
    return true;
  }, []);

  const addOfferBundle = useCallback((offer: Offer, products: Product[]): boolean => {
    if (
      offer.offerKind !== "fixed_bundle" ||
      offer.bundlePrice == null ||
      products.length !== offer.requiredQuantity ||
      products.some(isProductSoldOut)
    ) {
      return false;
    }
    const current = parseCartSnapshot(readRawCartSnapshot());
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    writeCartItems([
      ...current,
      {
        productId: `offer-${offer.slug}-${unique}`,
        slug: offer.slug,
        name: offer.title,
        categoryLabel: `${offer.requiredQuantity} product bundle`,
        price: offer.bundlePrice,
        quantity: products.length,
        image: offer.imageUrl,
        imageFit: offer.imageFit,
        imagePosition: offer.imagePosition,
        offerSlug: offer.slug,
        offerBundlePrice: offer.bundlePrice,
        includedProducts: products.map((product) => product.name),
      },
    ]);
    setIsDrawerOpen(true);
    return true;
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const current = parseCartSnapshot(readRawCartSnapshot());
    const next =
      quantity <= 0
        ? current.filter((item) => item.productId !== productId)
        : current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: Math.min(quantity, 20) }
              : item
          );
    writeCartItems(next);
  }, []);

  const increaseQuantity = useCallback((productId: string) => {
    const current = parseCartSnapshot(readRawCartSnapshot());
    const next = current.map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.min(item.quantity + 1, 20) }
        : item
    );
    writeCartItems(next);
  }, []);

  const decreaseQuantity = useCallback((productId: string) => {
    const current = parseCartSnapshot(readRawCartSnapshot());
    const next = current
      .map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter((item) => item.quantity > 0);
    writeCartItems(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = parseCartSnapshot(readRawCartSnapshot());
    writeCartItems(current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + (item.offerBundlePrice ?? item.price * item.quantity), 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      isHydrated,
      openDrawer,
      closeDrawer,
      addItem,
      addOfferBundle,
      updateQuantity,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      isHydrated,
      openDrawer,
      closeDrawer,
      addItem,
      addOfferBundle,
      updateQuantity,
      increaseQuantity,
      decreaseQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
