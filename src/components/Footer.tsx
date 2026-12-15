import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import { InstagramIcon } from "@/components/icons/InstagramIcon";
import { BRAND_CONFIG } from "@/config/brand";
import {
  WHATSAPP_CONFIG,
  buildWhatsAppUrl,
  formatGeneralWhatsAppMessage,
} from "@/config/whatsapp";
import { BrandLogo } from "@/components/BrandLogo";

const SHOP_CATEGORIES = [
  { label: "RC Monster Trucks", href: "/collections/monster-trucks" },
  { label: "RC Off-Road Cars", href: "/collections/off-road" },
  { label: "RC Drift Cars", href: "/collections/drift-cars" },
  { label: "RC Racing Cars", href: "/collections/racing-cars" },
  { label: "RC Crawlers", href: "/collections/crawlers" },
  { label: "RC Stunt Cars", href: "/collections/stunt-cars" },
  { label: "RC Construction Toys", href: "/collections/construction-toys" },
  { label: "RC Rally Cars", href: "/collections/rally-cars" },
];

export function Footer() {
  const whatsappUrl = buildWhatsAppUrl(formatGeneralWhatsAppMessage());

  return (
    <footer className="bg-[#080808] text-[#F5F2EC] border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <Link href="/" className="w-fit">
              <BrandLogo variant="light" size="footer" />
            </Link>
            <p className="text-sm text-[#929292] leading-relaxed max-w-sm">
              {BRAND_CONFIG.description}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#E52B20] hover:bg-[#c92218] text-white px-4 py-2.5 text-xs font-[family-name:var(--font-space-grotesk)] font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>
              <a
                href={BRAND_CONFIG.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-white/20 hover:border-white text-white px-4 py-2.5 text-xs font-[family-name:var(--font-space-grotesk)] font-semibold uppercase tracking-[0.14em] transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Instagram</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#929292] mb-5">
              Navigation
            </h3>
            <ul className="flex flex-col gap-3">
              {BRAND_CONFIG.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-[#F5F2EC]/80 hover:text-[#FF8500] transition-colors font-[family-name:var(--font-space-grotesk)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/cart"
                  className="text-sm text-[#F5F2EC]/80 hover:text-[#FF8500] transition-colors font-[family-name:var(--font-space-grotesk)]"
                >
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="text-sm text-[#F5F2EC]/80 hover:text-[#FF8500] transition-colors font-[family-name:var(--font-space-grotesk)]"
                >
                  Shipping &amp; Returns
                </Link>
              </li>
            </ul>
          </div>

          {/* Shop Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#929292] mb-5">
              Shop Categories
            </h3>
            <ul className="flex flex-col gap-3">
              {SHOP_CATEGORIES.map((cat) => (
                <li key={cat.href}>
                  <Link
                    href={cat.href}
                    className="text-sm text-[#F5F2EC]/80 hover:text-[#FF8500] transition-colors font-[family-name:var(--font-space-grotesk)]"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#929292] mb-5">
              Contact &amp; Orders
            </h3>
            <dl className="flex flex-col gap-3.5 text-sm">
              <div>
                <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#929292]">
                  WhatsApp Orders
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#F5F2EC]/90 hover:text-[#FF8500] transition-colors"
                  >
                    {WHATSAPP_CONFIG.displayNumber}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#929292]">
                  Mobile
                </dt>
                <dd className="mt-0.5">
                  <a
                    href={BRAND_CONFIG.contact.phoneHref}
                    className="text-[#F5F2EC]/90 hover:text-[#FF8500] transition-colors"
                  >
                    {BRAND_CONFIG.contact.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#929292]">
                  Email
                </dt>
                <dd className="text-[#F5F2EC]/90 mt-0.5 break-all">
                  {BRAND_CONFIG.contact.emailDisplay}
                </dd>
              </div>
              <div>
                <dt className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.16em] text-[#929292]">
                  Location
                </dt>
                <dd className="text-[#F5F2EC]/90 mt-0.5">
                  {BRAND_CONFIG.contact.locationDisplay}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Bottom Legal / Copyright Bar */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#929292] font-[family-name:var(--font-ibm-plex-mono)]">
          <p>
            © 2026 {BRAND_CONFIG.name}. All rights reserved.
          </p>
          <p>
            Instagram:{" "}
            <a
              href={BRAND_CONFIG.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F5F2EC] hover:text-[#FF8500] underline underline-offset-4"
            >
              {BRAND_CONFIG.social.instagramHandle}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
