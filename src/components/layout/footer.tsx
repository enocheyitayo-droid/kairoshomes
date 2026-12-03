import Link from "next/link";
import { Container } from "@/components/ui/container";
import { BrandLockup } from "@/components/brand/brand-logo";
import { ArchArt } from "@/components/illustrations/arch-art";

/** CAC registration number — shown as proof of incorporation. */
const RC_NUMBER = "9980763";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-hairline bg-surface">
      <Container className="relative grid grid-cols-1 gap-12 py-16 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" aria-label="Kairos Homes — home" className="inline-block">
            <BrandLockup width={168} className="h-auto" />
          </Link>
          <p className="mt-5 max-w-xs text-sm text-ink-muted">
            Handpicked listings and personal guidance for buying, selling, and settling in.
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

      {/* Legal strip: incorporation proof sits on its own line so it reads as a
          credential rather than as small print tucked under the tagline. */}
      <div className="border-t border-hairline">
        <Container className="flex flex-col items-center justify-between gap-3 py-6 text-xs text-ink-faint sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Kairos Homes. All rights reserved.</p>

          <p className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-1">
              <span className="uppercase tracking-wider">RC</span>
              <span className="font-medium text-ink-muted">{RC_NUMBER}</span>
            </span>
            <span className="hidden sm:inline">Registered with the Corporate Affairs Commission</span>
          </p>
        </Container>
      </div>
    </footer>
  );
}
