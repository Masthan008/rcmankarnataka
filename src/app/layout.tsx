import { Suspense } from "react";
import type { Metadata } from "next";
import {
  Bebas_Neue,
  IBM_Plex_Mono,
  Inter,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import { BRAND_CONFIG } from "@/config/brand";
import { CartProvider } from "@/context/CartContext";
import { SiteShell } from "@/components/SiteShell";
import { SITE_URL, getAbsoluteUrl, serializeJsonLd } from "@/lib/seo";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  weight: "400",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND_CONFIG.name} — Remote-Control Cars, Crawlers & RC Garage`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description: BRAND_CONFIG.description,
  keywords: [
    "RC Man Karnataka",
    "RC cars India",
    "RC cars Karnataka",
    "remote control cars",
    "RC crawler",
    "RC monster truck",
    "RC drift car",
    "RC off-road buggy",
    "MN82 RC crawler",
    "hobby grade RC cars",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: BRAND_CONFIG.name,
    title: `${BRAND_CONFIG.name} — Performance Remote-Control Cars`,
    description: BRAND_CONFIG.description,
    images: [
      {
        url: "/images/editorial/hero.jpg",
        width: 1200,
        height: 630,
        alt: "RC Man Karnataka — Remote-Control Cars & Crawlers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND_CONFIG.name} — Performance Remote-Control Cars`,
    description: BRAND_CONFIG.description,
    images: ["/images/editorial/hero.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        name: BRAND_CONFIG.name,
        url: SITE_URL,
        logo: getAbsoluteUrl(BRAND_CONFIG.logo.src),
        image: getAbsoluteUrl("/images/editorial/hero.jpg"),
        description: BRAND_CONFIG.description,
        telephone: "+91-7899141518",
        email: BRAND_CONFIG.contact.emailDisplay,
        address: {
          "@type": "PostalAddress",
          addressRegion: "Karnataka",
          addressCountry: "IN",
        },
        sameAs: [BRAND_CONFIG.social.instagramUrl],
      },
      {
        "@type": "WebSite",
        name: BRAND_CONFIG.name,
        url: SITE_URL,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/shop?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${bebasNeue.variable} ${inter.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F5F2EC] text-[#111111] selection:bg-[#E52B20] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationJsonLd) }}
        />
        <CartProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#F5F2EC]" />}>
            <SiteShell>{children}</SiteShell>
          </Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
