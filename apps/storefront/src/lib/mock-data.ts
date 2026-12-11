import { gradientFor } from "./colorways";
import type { Product, ProductImage, ProductVariant } from "./types";

export const SIZES = ["XS", "S", "M", "L", "XL"] as const;

interface SeedProduct {
  slug: string;
  title: string;
  price: number;
  colorways: string[];
  description: string;
  fitNotes: string;
  tags: string[];
  /** Variant combos that are intentionally sold out, e.g. "Honey/XS". */
  soldOut?: string[];
}

function money(amount: number) {
  return { amount: amount.toFixed(2), currencyCode: "USD" };
}

function buildProduct(seed: SeedProduct): Product {
  const variants: ProductVariant[] = [];
  for (const colorway of seed.colorways) {
    for (const size of SIZES) {
      variants.push({
        id: `gid://mel/ProductVariant/${seed.slug}-${colorway.toLowerCase()}-${size.toLowerCase()}`,
        title: `${colorway} / ${size}`,
        availableForSale: !(seed.soldOut ?? []).includes(`${colorway}/${size}`),
        price: money(seed.price),
        selectedOptions: [
          { name: "Colorway", value: colorway },
          { name: "Size", value: size },
        ],
      });
    }
  }

  const images: ProductImage[] = seed.colorways.flatMap(
    (colorway): ProductImage[] => [
      {
        id: `img-${seed.slug}-${colorway.toLowerCase()}-front`,
        altText: `${seed.title} in ${colorway} — front view`,
        gradient: gradientFor(colorway),
      },
      {
        id: `img-${seed.slug}-${colorway.toLowerCase()}-detail`,
        altText: `${seed.title} in ${colorway} — stitch and hardware detail`,
        gradient: gradientFor(colorway),
      },
    ],
  );

  return {
    id: `gid://mel/Product/${seed.slug}`,
    handle: seed.slug,
    title: seed.title,
    description: seed.description,
    tags: seed.tags,
    priceRange: {
      minVariantPrice: money(seed.price),
      maxVariantPrice: money(seed.price),
    },
    options: [
      { name: "Colorway", values: seed.colorways },
      { name: "Size", values: [...SIZES] },
    ],
    variants,
    images,
    fitNotes: seed.fitNotes,
  };
}

export const mockProducts: Product[] = [
  buildProduct({
    slug: "the-sofia-set",
    title: "The Sofia Set",
    price: 84,
    colorways: ["Honey", "Cacao"],
    tags: ["set", "featured"],
    description:
      "Our signature two-piece: a fixed triangle top with hand-finished seams and a tie-side brief that sits exactly where you knot it. Cut from double-lined, crinkle-free matte lycra that holds its shape in and out of the water. The set that started Melly Girls — drafted eleven times before we let it leave the studio.",
    fitNotes:
      "True to size. The top offers light, moulded support without padding bulk; ties at the neck and back let you set the lift. Brief is mid-coverage with a gentle high-cut leg. Between sizes? Size down in the top, stay true in the brief.",
    soldOut: ["Cacao/XS"],
  }),
  buildProduct({
    slug: "the-luna-top",
    title: "The Luna Top",
    price: 64,
    colorways: ["Shell", "Honey"],
    tags: ["top"],
    description:
      "A balconette-inspired swim top with a soft underwire channel and wide-set straps, built for women who want real structure at the beach. The band is cut on the cross-grain so it anchors without digging. Pairs with any Melly Girls bottom — we drafted it to mix.",
    fitNotes:
      "Supportive through D cups. The underwire is encased in brushed lining so it never touches skin. If you usually wear two band sizes, choose the smaller — the cross-grain band relaxes about half a size with wear.",
  }),
  buildProduct({
    slug: "the-amelie-set",
    title: "The Amélie Set",
    price: 88,
    colorways: ["Terracotta", "Sand"],
    tags: ["set", "featured"],
    description:
      "A square-neck longline top with a high-rise, leg-lengthening bottom. The Amélie is our most architectural set — clean lines, hidden shelf support, and a rise that hits at the narrowest point of the waist on every size, because we grade the rise, not just the width.",
    fitNotes:
      "True to size with a sculpted, compressive feel. The high-rise bottom is drafted with a contoured back seam for shape, not just stretch. The longline top runs snug through the ribs by design.",
    soldOut: ["Sand/XL"],
  }),
  buildProduct({
    slug: "the-dourada-one-piece",
    title: "The Dourada One-Piece",
    price: 88,
    colorways: ["Honey", "Espresso"],
    tags: ["one-piece", "featured"],
    description:
      "Dourada — 'golden' in Portuguese. A plunge-front one-piece with an open back and a low scooped leg, lined throughout in our signature brushed interior. The front panel is cut in one continuous piece so there is no center seam to pucker or print through.",
    fitNotes:
      "Runs true to size for torsos up to 32 inches; if you are long-waisted, size up. Adjustable sliders at the shoulder give two inches of strap play. Moderate seat coverage.",
  }),
  buildProduct({
    slug: "the-capri-set",
    title: "The Capri Set",
    price: 78,
    colorways: ["Sand", "Olive"],
    tags: ["set"],
    description:
      "A bandeau with a removable halter cord and a low-rise, nineties-line bottom. The Capri is the set you forget you are wearing — silicone-backed elastic keeps the bandeau honest through actual swimming, not just posing near water.",
    fitNotes:
      "The bandeau is true to size with firm, even tension; wear the cord for anything more athletic than floating. The low-rise bottom sits on the hip bone — size up for a looser, slouchier line.",
  }),
  buildProduct({
    slug: "the-ines-set",
    title: "The Inès Set",
    price: 82,
    colorways: ["Cacao", "Shell"],
    tags: ["set"],
    description:
      "A ruched underwire top with a fuller-coverage, high-waisted bottom. The Inès is our love letter to classic Riviera swim — gathered cups that flatter every shape, gold-tone hardware we cast ourselves, and a waistband that smooths without squeezing.",
    fitNotes:
      "Cups run generous; most women take their usual size. The high waist hits just below the navel with full back coverage. Hardware is nickel-free, salt- and chlorine-safe.",
  }),
];

export function getMockProducts(): Product[] {
  return mockProducts;
}

export function getMockProduct(handle: string): Product | undefined {
  return mockProducts.find((product) => product.handle === handle);
}
