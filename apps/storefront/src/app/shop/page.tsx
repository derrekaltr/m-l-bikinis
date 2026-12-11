import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { swatchHexFor } from "@/lib/colorways";
import { getProducts } from "@/lib/shopify";
import { colorwaysOf } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "The full Melly Girls drop — bikini sets, tops and one-pieces in the honey palette, sizes XS to XL.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ colorway?: string }>;
}) {
  const { colorway } = await searchParams;
  const products = await getProducts();

  const allColorways = Array.from(
    new Set(products.flatMap((product) => colorwaysOf(product))),
  );

  const activeColorway =
    colorway && allColorways.includes(colorway) ? colorway : undefined;

  const filtered = activeColorway
    ? products.filter((product) =>
        colorwaysOf(product).includes(activeColorway),
      )
    : products;

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
      <p className="eyebrow mb-2 text-honey-deep">The Première drop</p>
      <h1 className="font-display text-5xl text-ink">Shop all swim</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
        Sets, tops and one-pieces in seven honey-family shades. Everything
        mixes; everything is double-lined.
      </p>

      {/* Colorway filter */}
      <nav aria-label="Filter by colorway" className="rule mt-8 pt-6">
        <ul className="flex flex-wrap items-center gap-3">
          <li>
            <Link
              href="/shop"
              aria-current={!activeColorway ? "page" : undefined}
              className={`eyebrow inline-block border px-4 py-2 transition-colors ${
                !activeColorway
                  ? "border-ink bg-ink text-cream"
                  : "border-ink/25 text-ink hover:border-ink"
              }`}
            >
              All
            </Link>
          </li>
          {allColorways.map((value) => {
            const active = value === activeColorway;
            return (
              <li key={value}>
                <Link
                  href={`/shop?colorway=${encodeURIComponent(value)}`}
                  aria-current={active ? "page" : undefined}
                  className={`eyebrow inline-flex items-center gap-2 border px-4 py-2 transition-colors ${
                    active
                      ? "border-ink bg-ink text-cream"
                      : "border-ink/25 text-ink hover:border-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-ink/20"
                    style={{ backgroundColor: swatchHexFor(value) }}
                  />
                  {value}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <p className="mt-8 text-xs text-ink-soft" role="status">
        {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
        {activeColorway ? ` in ${activeColorway}` : ""}
      </p>

      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-10 text-sm text-ink-soft">
          Nothing in that shade right now — it will return when the fabric is
          right. <Link href="/shop" className="underline">See everything</Link>.
        </p>
      )}
    </div>
  );
}
