"use client";

import { usePathname } from "next/navigation";
import { Header } from "./header";
import { Footer } from "./footer";
import { ThemeToggle } from "./theme-toggle";
import { CookieNotice } from "./cookie-notice";
import { SiteIntro } from "@/components/brand/site-intro";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteIntro />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center">
        <div className="pointer-events-auto rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.18)]">
          <ThemeToggle />
        </div>
      </div>
      <CookieNotice />
    </>
  );
}
