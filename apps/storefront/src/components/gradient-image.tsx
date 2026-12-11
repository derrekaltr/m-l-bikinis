import type { ProductImage } from "@/lib/types";

/**
 * Renders a product image. Real Shopify images render as <img>; mock-mode
 * images render as warm CSS gradient blocks with an accessible label — the
 * storefront never hotlinks external imagery.
 */
export function GradientImage({
  image,
  className = "",
}: {
  image: ProductImage;
  className?: string;
}) {
  if (image.url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image.url}
        alt={image.altText}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={image.altText}
      className={`relative h-full w-full overflow-hidden ${className}`}
      style={{ background: image.gradient }}
    >
      {/* Soft sunlight bloom to keep placeholder blocks editorial, not flat. */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 20% 0%, rgba(255,250,240,0.45) 0%, rgba(255,250,240,0) 55%)",
        }}
      />
    </div>
  );
}
