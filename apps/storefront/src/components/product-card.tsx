import Link from "next/link";
import { swatchHexFor } from "@/lib/colorways";
import { colorwaysOf, formatMoney, type Product } from "@/lib/types";
import { GradientImage } from "./gradient-image";

export function ProductCard({ product }: { product: Product }) {
  const colorways = colorwaysOf(product);
  const image = product.images[0];

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="aspect-[3/4] overflow-hidden">
        {image ? (
          <GradientImage
            image={image}
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : null}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl text-ink">{product.title}</h3>
          <p className="eyebrow mt-1 text-ink-soft">
            {colorways.join(" / ")}
          </p>
        </div>
        <p className="pt-1 text-sm text-ink">
          {formatMoney(product.priceRange.minVariantPrice)}
        </p>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {colorways.map((colorway) => (
          <span
            key={colorway}
            className="h-3 w-3 rounded-full border border-ink/20"
            style={{ backgroundColor: swatchHexFor(colorway) }}
          />
        ))}
      </div>
    </Link>
  );
}
