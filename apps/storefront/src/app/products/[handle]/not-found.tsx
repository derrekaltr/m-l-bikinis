import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-28 text-center sm:px-8">
      <p className="eyebrow mb-3 text-honey-deep">Rested for the season</p>
      <h1 className="font-display text-4xl text-ink">
        That piece isn&rsquo;t in this drop
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
        When a style sells through we let it rest until the fabric is right
        again. Everything currently in the studio is in the shop.
      </p>
      <Link
        href="/shop"
        className="eyebrow mt-8 inline-block bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
      >
        Shop the drop
      </Link>
    </div>
  );
}
