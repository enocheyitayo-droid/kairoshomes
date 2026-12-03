import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Logo } from "./logo";
import { ArchArt } from "@/components/illustrations/arch-art";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-surface">
      <Container className="relative grid grid-cols-1 gap-12 py-16 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-ink-muted">
            Handpicked listings and personal guidance for buying, selling, and settling in.
          </p>
          <p className="mt-8 text-xs text-ink-faint">
            &copy; 2026 Kairos Homes. All rights reserved.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            Get Started
          </h4>
          <ul className="space-y-3 text-sm text-ink-muted">
            <li><Link href="/#about" className="hover:text-ink">About</Link></li>
            <li><Link href="/#services" className="hover:text-ink">Services</Link></li>
            <li><Link href="/journal" className="hover:text-ink">Journal</Link></li>
            <li><Link href="/#contact" className="hover:text-ink">Contact</Link></li>
            <li><Link href="/dashboard" className="hover:text-ink">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            Connect
          </h4>
          <ul className="space-y-3 text-sm text-ink-muted">
            <li>
              <a href="#" className="hover:text-ink">Instagram</a>
            </li>
            <li>
              <a href="#" className="hover:text-ink">LinkedIn</a>
            </li>
          </ul>
        </div>

        <div className="pointer-events-none relative hidden min-h-[220px] md:block">
          <ArchArt variant="skyline-wire" className="absolute -right-10 -top-10 h-[280px] w-[200px] opacity-80" />
        </div>
      </Container>
    </footer>
  );
}
