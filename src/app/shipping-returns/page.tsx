import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageCircle, PackageCheck, RefreshCw, ShieldAlert } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { buildWhatsAppUrl, formatGeneralWhatsAppMessage } from "@/config/whatsapp";

export const metadata: Metadata = {
  title: "Shipping & Returns Policy",
  description:
    "Shipping timelines across Karnataka and India, dispatch details, and per-product refund and return eligibility at RC Man Karnataka.",
  alternates: { canonical: "/shipping-returns" },
  openGraph: {
    title: "Shipping & Returns Policy | RC Man Karnataka",
    description:
      "Read dispatch, delivery, shipping charges, and product-level return/refund policies for RC Man Karnataka.",
    url: "/shipping-returns",
  },
};

export default function ShippingReturnsPage() {
  const whatsappUrl = buildWhatsAppUrl(formatGeneralWhatsAppMessage());

  return (
    <div className="pt-20 bg-[#F5F2EC] text-[#111111] min-h-screen">
      <section className="bg-[#080808] text-white py-14 sm:py-20 border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          <Link
            href="/shop"
            className="mb-6 inline-flex items-center gap-2 font-[family-name:var(--font-ibm-plex-mono)] text-xs uppercase tracking-[0.16em] text-[#FF8500] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Shop
          </Link>
          <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[11px] uppercase tracking-[0.2em] text-[#FF8500] mb-3">
            Store Policy · {BRAND_CONFIG.name}
          </p>
          <h1 className="font-[family-name:var(--font-bebas-neue)] text-5xl sm:text-7xl leading-[0.92] tracking-[0.02em] uppercase">
            Shipping &amp; Returns Policy
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base text-[#F5F2EC]/80 leading-relaxed">
            Clear dispatch timelines, delivery windows across India, and
            model-specific refund eligibility shown on every RC car listing.
          </p>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#111111]/12 p-6 sm:p-8">
            <PackageCheck className="w-6 h-6 text-[#E52B20] mb-4" />
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase">
              Dispatch &amp; Delivery (India)
            </h2>
            <p className="mt-3 text-sm text-[#444444] leading-relaxed">
              Standard dispatch typically takes <strong>0–2 business days</strong>{" "}
              after WhatsApp order confirmation, with pan-India delivery in{" "}
              <strong>1–7 business days</strong> depending on pin code. Each
              product listing displays its exact shipping charge and delivery window.
            </p>
          </div>

          <div className="bg-white border border-[#111111]/12 p-6 sm:p-8">
            <RefreshCw className="w-6 h-6 text-[#E52B20] mb-4" />
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase">
              Refund-Eligible Models
            </h2>
            <p className="mt-3 text-sm text-[#444444] leading-relaxed">
              Models marked <strong>Refund / Return Available</strong> on their
              product page may be returned within their listed return window (e.g.
              7 days) in unused, original packaging for transit damage or verified
              manufacturing defects, confirmed with an unboxing video.
            </p>
          </div>

          <div className="bg-white border border-[#111111]/12 p-6 sm:p-8">
            <ShieldAlert className="w-6 h-6 text-[#E52B20] mb-4" />
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold uppercase">
              Non-Refundable Models
            </h2>
            <p className="mt-3 text-sm text-[#444444] leading-relaxed">
              Hobby-grade or clearance listings marked{" "}
              <strong>No Refund / Final Sale</strong> are tested prior to dispatch
              and are not eligible for return or refund once delivered. Always
              check the product page policy badge before ordering.
            </p>
          </div>
        </div>

        <div className="mt-8 bg-white border border-[#111111]/12 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <p className="font-[family-name:var(--font-ibm-plex-mono)] text-[10px] uppercase tracking-[0.18em] text-[#E52B20]">
              Need Help Before Ordering?
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold">
              Confirm shipping fee, delivery pin code, or return eligibility on WhatsApp
            </h2>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 bg-[#E52B20] hover:bg-[#111111] text-white px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Message on WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
