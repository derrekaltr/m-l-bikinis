import Link from "next/link";
import { NewsletterForm } from "./newsletter-form";

export function Footer() {
  return (
    <footer className="border-t border-ink/10 bg-shell">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr]">
          <div className="max-w-md">
            <p className="eyebrow mb-3 text-honey-deep">The honey letter</p>
            <h2 className="font-display text-3xl text-ink">
              First swim of every drop
            </h2>
            <p className="mt-3 mb-6 text-sm leading-relaxed text-ink-soft">
              New colorways, restocks, and fit notes from the studio — a few
              times a season, never more.
            </p>
            <NewsletterForm />
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm">
            <nav aria-label="Shop">
              <p className="eyebrow mb-4 text-ink-soft">Shop</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/shop" className="hover:text-honey-deep">
                    All swim
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-honey-deep">
                    Our story
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-honey-deep">
                    Cart
                  </Link>
                </li>
              </ul>
            </nav>
            <nav aria-label="Legal">
              <p className="eyebrow mb-4 text-ink-soft">Legal</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/about" className="hover:text-honey-deep">
                    Privacy policy
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-honey-deep">
                    Terms of service
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-honey-deep">
                    Shipping &amp; returns
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="rule mt-12 flex flex-col gap-3 pt-6 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-xl text-ink">Melly Girls</p>
          <p>
            &copy; {new Date().getFullYear()} Melly Girls &middot; by Mel Noleto &middot; mel means honey
            &middot; made for warm water
          </p>
        </div>
      </div>
    </footer>
  );
}
