"use client";

import { useMemo, useState } from "react";
import { swatchHexFor } from "@/lib/colorways";
import { useCart } from "@/lib/cart-context";
import {
  colorwaysOf,
  formatMoney,
  sizesOf,
  type Product,
} from "@/lib/types";
import { GradientImage } from "./gradient-image";
import { SizeGuideTable } from "./size-guide";

export function ProductDetail({ product }: { product: Product }) {
  const colorways = colorwaysOf(product);
  const sizes = sizesOf(product);
  const { addLine } = useCart();

  const [selectedColorway, setSelectedColorway] = useState(colorways[0] ?? "");
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const selectedVariant = useMemo(() => {
    if (!selectedSize) return undefined;
    return product.variants.find((variant) =>
      variant.selectedOptions.every(
        (option) =>
          (option.name === "Colorway" && option.value === selectedColorway) ||
          (option.name === "Size" && option.value === selectedSize),
      ),
    );
  }, [product.variants, selectedColorway, selectedSize]);

  function availabilityFor(size: string): boolean {
    const variant = product.variants.find((candidate) =>
      candidate.selectedOptions.every(
        (option) =>
          (option.name === "Colorway" && option.value === selectedColorway) ||
          (option.name === "Size" && option.value === size),
      ),
    );
    return variant?.availableForSale ?? false;
  }

  const galleryImages = useMemo(() => {
    const matching = product.images.filter((image) =>
      image.altText.toLowerCase().includes(selectedColorway.toLowerCase()),
    );
    return matching.length > 0 ? matching : product.images.slice(0, 2);
  }, [product.images, selectedColorway]);

  const price = selectedVariant?.price ?? product.priceRange.minVariantPrice;
  const canAdd = Boolean(selectedVariant?.availableForSale);

  function handleAddToCart() {
    if (!selectedVariant || !selectedSize) return;
    addLine({
      merchandiseId: selectedVariant.id,
      productHandle: product.handle,
      productTitle: product.title,
      colorway: selectedColorway,
      size: selectedSize,
      price: selectedVariant.price,
      quantity: 1,
      gradient: galleryImages[0]?.gradient ?? "",
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        {/* Gallery */}
        <div className="grid gap-4 sm:grid-cols-2">
          {galleryImages.map((image, index) => (
            <div
              key={image.id}
              className={`overflow-hidden ${
                index === 0 ? "aspect-[3/4] sm:col-span-2 sm:aspect-[4/3]" : "aspect-[3/4]"
              }`}
            >
              <GradientImage image={image} />
            </div>
          ))}
        </div>

        {/* Purchase panel */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-2 text-honey-deep">The Première drop</p>
          <h1 className="font-display text-4xl text-ink sm:text-5xl">
            {product.title}
          </h1>
          <p className="mt-3 text-lg text-ink">{formatMoney(price)}</p>

          <p className="mt-5 text-sm leading-relaxed text-ink-soft">
            {product.description}
          </p>

          {/* Colorway swatches */}
          <fieldset className="mt-8">
            <legend className="eyebrow mb-3 text-ink">
              Colorway — {selectedColorway}
            </legend>
            <div className="flex gap-3">
              {colorways.map((colorway) => {
                const active = colorway === selectedColorway;
                return (
                  <button
                    key={colorway}
                    type="button"
                    onClick={() => setSelectedColorway(colorway)}
                    aria-pressed={active}
                    aria-label={`Colorway: ${colorway}`}
                    className={`h-9 w-9 rounded-full border-2 transition-all ${
                      active
                        ? "border-ink ring-1 ring-ink ring-offset-2 ring-offset-cream"
                        : "border-ink/20 hover:border-ink/50"
                    }`}
                    style={{ backgroundColor: swatchHexFor(colorway) }}
                  />
                );
              })}
            </div>
          </fieldset>

          {/* Size selector */}
          <fieldset className="mt-7">
            <legend className="eyebrow mb-3 text-ink">
              Size{selectedSize ? ` — ${selectedSize}` : ""}
            </legend>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => {
                const available = availabilityFor(size);
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={active}
                    className={`eyebrow min-w-12 border px-4 py-3 transition-colors ${
                      active
                        ? "border-ink bg-ink text-cream"
                        : available
                          ? "border-ink/25 text-ink hover:border-ink"
                          : "cursor-not-allowed border-ink/10 text-ink/30 line-through"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            {selectedSize && !canAdd && (
              <p className="mt-3 text-xs text-honey-deep" role="status">
                This size is sold out in {selectedColorway} — it returns next
                drop.
              </p>
            )}
          </fieldset>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={!canAdd}
            className="eyebrow mt-8 w-full bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep disabled:cursor-not-allowed disabled:bg-ink/30"
          >
            {added
              ? "Added to cart ✓"
              : selectedSize
                ? canAdd
                  ? "Add to cart"
                  : "Sold out"
                : "Select a size"}
          </button>
          <p aria-live="polite" className="sr-only">
            {added ? `${product.title} added to cart` : ""}
          </p>

          {/* Fit notes + size guide accordions */}
          <div className="rule mt-10">
            <details className="group border-b border-ink/10">
              <summary className="flex items-center justify-between py-4">
                <span className="eyebrow text-ink">Fit notes</span>
                <span aria-hidden="true" className="accordion-icon text-lg">
                  +
                </span>
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-ink-soft">
                {product.fitNotes}
              </p>
            </details>
            <details className="group border-b border-ink/10">
              <summary className="flex items-center justify-between py-4">
                <span className="eyebrow text-ink">Size guide</span>
                <span aria-hidden="true" className="accordion-icon text-lg">
                  +
                </span>
              </summary>
              <div className="pb-5">
                <SizeGuideTable />
              </div>
            </details>
            <details className="group border-b border-ink/10">
              <summary className="flex items-center justify-between py-4">
                <span className="eyebrow text-ink">Fabric &amp; care</span>
                <span aria-hidden="true" className="accordion-icon text-lg">
                  +
                </span>
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-ink-soft">
                82% recycled nylon, 18% spandex; fully double-lined in brushed
                matte lycra. Rinse in cold fresh water after wear, lay flat in
                shade to dry. Never machine wash — honey fades in hot water.
              </p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
