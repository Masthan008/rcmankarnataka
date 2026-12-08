export function formatINR(amount: number): string {
  return `₹${formatINRPlain(amount)}`;
}

export function formatINRPlain(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Future Cloudinary helper stub (Phase 2).
 * Currently passes through local `/images/...` paths unchanged.
 */
export function resolveMediaUrl(pathOrPublicId: string): string {
  return pathOrPublicId;
}
