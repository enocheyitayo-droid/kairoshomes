import type { Metadata } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme-provider";
import { StoreHydration } from "@/lib/store-hydration";
import { SiteChrome } from "@/components/layout/site-chrome";

export const metadata: Metadata = {
  title: "Kairos Homes — Find the place you'll love to come home to",
  description:
    "Handpicked listings and personal guidance for buying, selling, and settling in. Kairos Homes is a high-craft real estate showcase with live listings, a journal, and a booking & payments flow.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="day h-full">
      <body className="min-h-full flex flex-col bg-surface text-ink kh-noise antialiased">
        <ThemeProvider>
          <StoreHydration>
            <SiteChrome>{children}</SiteChrome>
          </StoreHydration>
        </ThemeProvider>
      </body>
    </html>
  );
}
