import Link from "next/link";
import { CartCount } from "./cart-count";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-cream/90 backdrop-blur-sm">
      <p className="eyebrow bg-ink py-2 text-center text-[0.625rem] text-cream">
        The Première drop is live &middot; complimentary US shipping over $100
      </p>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <nav aria-label="Primary" className="flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="eyebrow text-ink transition-colors hover:text-honey-deep"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          className="font-display text-3xl font-medium tracking-wide text-ink"
          aria-label="Melly Girls — home"
        >
          Melly Girls
        </Link>
        <div className="flex items-center justify-end">
          <CartCount />
        </div>
      </div>
    </header>
  );
}
