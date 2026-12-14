export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.rcmankarnataka.shop"
).replace(/\/+$/, "");

export const INDEXNOW_KEY = "8f4c2a8b7e1d5c3a90e6f4b2d817a391";

export function getAbsoluteUrl(path = "/"): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? SITE_URL : `${SITE_URL}${cleanPath}`;
}

export function truncateDescription(text: string, maxLength = 158): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength - 1).trimEnd()}…`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
