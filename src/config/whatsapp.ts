import type { CartItem, Product } from "@/types/catalog";
import { formatINRPlain } from "@/lib/format";

/**
 * CENTRAL WHATSAPP CONFIGURATION (Phase 1)
 * Official RC Man Karnataka WhatsApp Business number: +91 78991 41518
 */
export const WHATSAPP_CONFIG = {
  phoneNumberDigits: "917899141518",
  displayNumber: "+91 78991 41518",
  isPlaceholderNumber: false,
} as const;

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = WHATSAPP_CONFIG.phoneNumberDigits.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

export function formatCartOrderWhatsAppMessage(items: CartItem[]): string {
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const estimatedTotal = items.reduce(
    (sum, item) => sum + (item.offerBundlePrice ?? item.price * item.quantity),
    0
  );

  const productLines = items
    .map((item, idx) => {
      const lineTotal = item.offerBundlePrice ?? item.price * item.quantity;
      const included = item.includedProducts?.length
        ? `\n   Includes: ${item.includedProducts.join(", ")}`
        : "";
      return `${idx + 1}. ${item.name}\n   Quantity: ${item.quantity}\n   Price: ₹${formatINRPlain(lineTotal)}${included}`;
    })
    .join("\n\n");

  return [
    "Hello RC Man Karnataka!",
    "",
    "I would like to place an order.",
    "",
    "Products:",
    "",
    productLines,
    "",
    `Total quantity: ${totalQuantity}`,
    "",
    `Estimated order total: ₹${formatINRPlain(estimatedTotal)}`,
    "",
    "Please confirm product availability and delivery details.",
    "",
    "Thank you!",
  ].join("\n");
}

export function formatSingleProductWhatsAppMessage(
  product: Product,
  quantity = 1
): string {
  const total = product.price * quantity;
  return [
    "Hello RC Man Karnataka!",
    "",
    "I would like to enquire about / order this RC model:",
    "",
    `1. ${product.name}`,
    `   Quantity: ${quantity}`,
    `   Price: ₹${formatINRPlain(total)}`,
    "",
    `Total quantity: ${quantity}`,
    "",
    `Estimated order total: ₹${formatINRPlain(total)}`,
    "",
    "Please confirm product availability and delivery details.",
    "",
    "Thank you!",
  ].join("\n");
}

export function formatGeneralWhatsAppMessage(): string {
  return [
    "Hello RC Man Karnataka!",
    "",
    "I am exploring your RC car & construction toy collection and would like assistance with choosing a model or checking availability.",
    "",
    "Thank you!",
  ].join("\n");
}
