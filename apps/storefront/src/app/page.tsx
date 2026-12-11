import Link from "next/link";
import { GradientImage } from "@/components/gradient-image";
import { ProductCard } from "@/components/product-card";
import { gradientFor } from "@/lib/colorways";
import { getProducts } from "@/lib/shopify";

export default async function HomePage() {
  const products = await getProducts();
  const featured = products
    .filter((product) => product.tags.includes("featured"))
    .slice(0, 3);
  const featuredOrFirst = featured.length > 0 ? featured : products.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-sand">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 120% at 85% 10%, rgba(201,138,59,0.35) 0%, rgba(201,138,59,0) 60%)",
          }}
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-start px-5 py-24 sm:px-8 sm:py-32 lg:py-40">
          <p className="eyebrow mb-5 text-honey-deep">
            Melly Girls &middot; by Mel Noleto
          </p>
          <h1 className="max-w-3xl font-display text-5xl leading-[1.05] text-ink sm:text-6xl lg:text-7xl">
            Swim in the color of
            <em className="text-honey-deep"> late afternoon.</em>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Bikinis in a honey palette, cut and graded in small drops. Every
            seam placed on a real body before it reaches yours.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/shop"
              className="eyebrow bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
            >
              Shop the drop
            </Link>
            <Link
              href="/about"
              className="eyebrow border border-ink px-8 py-4 text-ink transition-colors hover:bg-ink hover:text-cream"
            >
              Our story
            </Link>
          </div>
        </div>
      </section>

      {/* Featured collection */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="eyebrow mb-2 text-honey-deep">The Première drop</p>
            <h2 className="font-display text-4xl text-ink">
              Six pieces, one palette
            </h2>
          </div>
          <Link
            href="/shop"
            className="eyebrow hidden text-ink transition-colors hover:text-honey-deep sm:block"
          >
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featuredOrFirst.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        <Link
          href="/shop"
          className="eyebrow mt-10 block text-ink transition-colors hover:text-honey-deep sm:hidden"
        >
          View all →
        </Link>
      </section>

      {/* Fit promise */}
      <section className="bg-shell">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <p className="eyebrow mb-3 text-honey-deep">The fit promise</p>
          <h2 className="max-w-2xl font-display text-4xl leading-tight text-ink sm:text-5xl">
            Made to fit like it was sewn for you.
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            <div>
              <p className="rule pt-5 font-display text-2xl text-ink">
                Graded by body, not by math
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Most swim scales one sample up and down. We re-draft rises,
                strap lengths and cup depth at every size, on fit models from
                XS to XL — so an XL is not a stretched XS.
              </p>
            </div>
            <div>
              <p className="rule pt-5 font-display text-2xl text-ink">
                Double-lined, always
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Every piece is fully lined in brushed matte lycra. Opaque when
                wet, smooth against skin, and shape-stable after a season of
                salt and sun.
              </p>
            </div>
            <div>
              <p className="rule pt-5 font-display text-2xl text-ink">
                Eleven drafts minimum
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                No style leaves the studio before its eleventh pattern
                revision. If a seam puckers, prints through, or shifts when you
                swim, it goes back.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial band */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div className="aspect-[4/5] overflow-hidden">
            <GradientImage
              image={{
                id: "editorial-honey",
                altText:
                  "Warm honey-toned editorial still: afternoon light across sand",
                gradient: gradientFor("Honey"),
              }}
            />
          </div>
          <div>
            <p className="eyebrow mb-3 text-honey-deep">From the studio</p>
            <h2 className="font-display text-4xl leading-tight text-ink">
              We only make swim. We only make it in honey.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft sm:text-base">
              Melly Girls began with a single bolt of amber lycra and a stubborn idea:
              that a bikini should be drafted with the same care as a tailored
              jacket. We release small, numbered drops instead of endless
              seasons — when a colorway sells through, it rests until the
              fabric is right again.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
              Every shade on this site lives between cream and cacao, because a
              tight palette is how a two-piece from one drop mixes perfectly
              with a top from the next.
            </p>
            <Link
              href="/about"
              className="eyebrow mt-8 inline-block border-b border-ink pb-1 text-ink transition-colors hover:border-honey-deep hover:text-honey-deep"
            >
              Read the full story
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
