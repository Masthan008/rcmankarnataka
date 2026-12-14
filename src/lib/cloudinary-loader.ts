import type { ImageLoaderProps } from "next/image";
import { isCloudinaryUrl, optimizeCloudinaryImageUrl } from "./cloudinary-media";

export default function cloudinaryImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  if (isCloudinaryUrl(src, "image")) {
    return optimizeCloudinaryImageUrl(src, width, quality ?? "auto");
  }
  return src;
}
