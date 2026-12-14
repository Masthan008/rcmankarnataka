export type VideoRotation = 0 | 90 | 180 | 270;

const CLOUDINARY_HOST_RE = /^https?:\/\/res\.cloudinary\.com\/([^/]+)\/(image|video)\/upload\/(.+)$/i;

function splitCloudinaryTail(rest: string): { transforms: string[]; tail: string } {
  const parts = rest.split("/");
  const firstAssetIdx = parts.findIndex(
    (segment, index) =>
      index === parts.length - 1 ||
      /^v\d+$/.test(segment) ||
      segment === "rcman"
  );

  if (firstAssetIdx <= 0) {
    return { transforms: [], tail: rest };
  }

  return {
    transforms: parts.slice(0, firstAssetIdx),
    tail: parts.slice(firstAssetIdx).join("/"),
  };
}

export function isCloudinaryUrl(
  url: string | null | undefined,
  resourceType?: "image" | "video"
): boolean {
  if (!url) return false;
  const match = url.trim().match(CLOUDINARY_HOST_RE);
  if (!match) return false;
  if (!resourceType) return true;
  return match[2].toLowerCase() === resourceType;
}

/**
 * Rewrites Cloudinary image delivery URLs to serve properly sized, auto-formatted (AVIF/WebP)
 * and auto-compressed assets directly from Cloudinary CDN.
 */
export function optimizeCloudinaryImageUrl(
  url: string,
  width: number,
  quality: number | "auto" = "auto"
): string {
  const trimmed = url.trim();
  const match = trimmed.match(CLOUDINARY_HOST_RE);
  if (!match || match[2].toLowerCase() !== "image") {
    return trimmed;
  }

  const [, cloudName, , rest] = match;
  const { transforms, tail } = splitCloudinaryTail(rest);

  const preservedTokens = transforms
    .flatMap((seg) => seg.split(","))
    .filter(
      (token) =>
        token &&
        !/^(f_|q_|w_|h_|c_|dpr_)/.test(token)
    );

  const safeWidth = Math.max(120, Math.min(2400, Math.round(width)));
  const qToken = quality === "auto" ? "q_auto:good" : `q_${quality}`;
  const deliverySegment = [
    ...preservedTokens,
    "f_auto",
    qToken,
    "c_limit",
    `w_${safeWidth}`,
  ].join(",");

  return `https://res.cloudinary.com/${cloudName}/image/upload/${deliverySegment}/${tail}`;
}

export function getCloudinaryVideoRotation(url: string | null | undefined): VideoRotation {
  if (!url) return 0;
  const match = url.trim().match(CLOUDINARY_HOST_RE);
  if (!match || match[2].toLowerCase() !== "video") {
    return 0;
  }

  const { transforms } = splitCloudinaryTail(match[3]);
  const tokens = transforms.flatMap((seg) => seg.split(","));
  for (const token of tokens) {
    if (token === "a_90") return 90;
    if (token === "a_180") return 180;
    if (token === "a_270") return 270;
  }
  return 0;
}

/**
 * Normalizes a Cloudinary video URL to a compressed browser-ready MP4/WebM stream
 * and preserves or updates its Cloudinary orientation angle (`a_0` | `a_90` | `a_180` | `a_270`).
 */
export function normalizeCloudinaryVideoUrl(
  secureUrl: string,
  format?: string,
  rotation?: VideoRotation
): string {
  const trimmed = secureUrl.trim();
  const match = trimmed.match(CLOUDINARY_HOST_RE);
  if (!match || match[2].toLowerCase() !== "video") {
    return trimmed;
  }

  const [, cloudName, , rest] = match;
  const { transforms, tail } = splitCloudinaryTail(rest);
  const currentRotation = rotation ?? getCloudinaryVideoRotation(trimmed);

  const tokens = transforms
    .flatMap((seg) => seg.split(","))
    .filter(
      (token) =>
        token &&
        !/^(a_|f_|q_)/.test(token)
    );

  const lowerFormat = (format ?? "").toLowerCase();
  const isWebm = lowerFormat === "webm" || /\.webm(\?.*)?$/i.test(tail);

  const deliveryTokens = [
    ...tokens,
    ...(currentRotation !== 0 ? [`a_${currentRotation}`] : []),
    ...(isWebm ? ["q_auto"] : ["f_mp4", "q_auto"]),
  ];

  const normalizedTail = isWebm
    ? tail
    : tail.replace(/\.[^/.?#]+(\?.*)?$/, ".mp4$1");

  return `https://res.cloudinary.com/${cloudName}/video/upload/${deliveryTokens.join(",")}/${normalizedTail}`;
}

export function setCloudinaryVideoRotation(url: string, rotation: VideoRotation): string {
  return normalizeCloudinaryVideoUrl(url, undefined, rotation);
}

export function stepVideoRotation(
  current: VideoRotation,
  delta: 90 | -90 | 180
): VideoRotation {
  const next = (current + delta + 360) % 360;
  if (next === 90 || next === 180 || next === 270) return next;
  return 0;
}
