import Image from "next/image";
import { BRAND_CONFIG } from "@/config/brand";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  size?: "header" | "footer";
  className?: string;
}

/**
 * Official RC MAN KARNATAKA logo.
 * Renders the exact supplied emblem image intact (square aspect, object-contain,
 * zero distortion or cropping) paired cleanly with the brand wordmark.
 */
export function BrandLogo({
  variant = "dark",
  compact = false,
  size = "header",
  className = "",
}: BrandLogoProps) {
  const primaryColor = variant === "light" ? "text-[#FFFFFF]" : "text-[#111111]";
  const subColor = variant === "light" ? "text-[#929292]" : "text-[#555555]";
  const imgSize =
    size === "footer"
      ? "w-16 h-16"
      : compact
      ? "w-9 h-9"
      : "w-9 h-9 sm:w-12 sm:h-12";

  return (
    <span
      className={`inline-flex items-center gap-2 sm:gap-3 select-none min-w-0 ${className}`}
      aria-label={BRAND_CONFIG.name}
    >
      <span
        className={`relative ${imgSize} shrink-0 bg-white rounded-md p-0.5 border border-[#111111]/15 overflow-hidden shadow-xs`}
      >
        <Image
          src={BRAND_CONFIG.logo.src}
          alt={BRAND_CONFIG.logo.alt}
          fill
          className="object-contain"
          sizes="64px"
          priority
        />
      </span>
      <span className="flex flex-col leading-none min-w-0">
        <span
          className={`font-[family-name:var(--font-bebas-neue)] tracking-[0.06em] truncate ${
            size === "footer"
              ? "text-3xl"
              : compact
              ? "text-lg"
              : "text-lg sm:text-[26px]"
          } ${primaryColor}`}
        >
          RC MAN <span className="text-[#E52B20]">KARNATAKA</span>
        </span>
        {!compact && (
          <span
            className={`hidden sm:block font-[family-name:var(--font-ibm-plex-mono)] text-[9px] uppercase tracking-[0.2em] mt-0.5 ${subColor}`}
          >
            Remote-Control Machines
          </span>
        )}
      </span>
    </span>
  );
}
