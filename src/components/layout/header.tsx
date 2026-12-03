"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Listings", href: "/listings" },
  { label: "Services", href: "/services" },
  { label: "Journal", href: "/journal" },
];

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
      className={`sticky top-0 z-50 transition-colors duration-300 ${isHome ? "-mb-20" : ""} ${
        scrolled ? "bg-surface/85 backdrop-blur-xl border-b border-hairline" : "bg-transparent"
      }`}
    >
      <Container className="flex h-20 items-center justify-between py-3.5">
        <Logo />

        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ButtonLink size="sm" href="/contact">
            Contact
          </ButtonLink>
        </div>

        <button
          className="rounded-full p-2 text-ink md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </Container>

      {mobileOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t border-hairline bg-surface md:hidden"
        >
          <Container className="flex flex-col gap-4 py-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-base font-medium text-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center justify-end pt-2">
              <ButtonLink size="sm" href="/contact" onClick={() => setMobileOpen(false)}>
                Contact
              </ButtonLink>
            </div>
          </Container>
        </motion.div>
      )}
    </motion.header>
  );
}
