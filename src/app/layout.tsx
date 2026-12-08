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
  title: {
    default: `${BRAND_CONFIG.name} — Performance Remote-Control Cars`,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description: BRAND_CONFIG.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${bebasNeue.variable} ${inter.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F5F2EC] text-[#111111] selection:bg-[#E52B20] selection:text-white">
        <CartProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#F5F2EC]" />}>
            <SiteShell>{children}</SiteShell>
          </Suspense>
        </CartProvider>
      </body>
    </html>
  );
}
