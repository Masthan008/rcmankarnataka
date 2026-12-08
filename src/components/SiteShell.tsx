"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { WhatsAppFab } from "@/components/WhatsAppFab";
import { CatalogProvider } from "@/context/CatalogContext";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [searchOpenPath, setSearchOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const searchOpen = searchOpenPath === pathname;

  if (pathname.startsWith("/admin")) {
    return <main className="min-h-screen flex-1">{children}</main>;
  }

  return (
    <CatalogProvider>
      <>
        <Header onOpenSearch={() => setSearchOpenPath(pathname)} />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
        <CartDrawer />
        <SearchOverlay
          isOpen={searchOpen}
          onClose={() => setSearchOpenPath(null)}
        />
        <WhatsAppFab />
      </>
    </CatalogProvider>
  );
}
