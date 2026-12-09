"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import {
  buildWhatsAppUrl,
  formatGeneralWhatsAppMessage,
} from "@/config/whatsapp";

export function WhatsAppFab() {
  const pathname = usePathname();
  const href = buildWhatsAppUrl(formatGeneralWhatsAppMessage());
  const isProductPage = pathname.startsWith("/product/");

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire with RC Man Karnataka on WhatsApp"
      className={`fixed bottom-5 right-5 z-30 group items-center gap-2.5 bg-[#111111] hover:bg-[#E52B20] text-white border border-white/20 px-3.5 py-3 shadow-xl transition-all duration-200 hover:-translate-y-0.5 ${
        isProductPage ? "inline-flex lg:hidden" : "inline-flex"
      }`}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF8500] opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF8500]" />
      </span>
      <WhatsAppIcon className="w-4 h-4 shrink-0" />
      <span className="hidden sm:inline font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em]">
        WhatsApp Enquiry
      </span>
    </a>
  );
}
