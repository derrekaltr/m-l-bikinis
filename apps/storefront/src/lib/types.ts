export interface Money {
  amount: string;
  currencyCode: string;
}

export interface ProductImage {
  id: string;
  altText: string;
  /** Set when a real Shopify image exists. */
  url?: string;
  /** CSS background value used for placeholder imagery in mock mode. */
  gradient?: string;
}

export interface ProductOption {
  name: string;
  values: string[];
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  selectedOptions: SelectedOption[];
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  tags: string[];
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  options: ProductOption[];
  variants: ProductVariant[];
  images: ProductImage[];
  /** Short atelier-style note about cut, coverage and fabric. */
  fitNotes: string;
}

export interface CartLine {
  merchandiseId: string;
  productHandle: string;
  productTitle: string;
  colorway: string;
  size: string;
  price: Money;
  quantity: number;
  /** Gradient of the matching product image, for cart thumbnails. */
  gradient: string;
}

export function formatMoney(money: Money): string {
  const value = Number.parseFloat(money.amount);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: money.currencyCode || "USD",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

export function colorwaysOf(product: Product): string[] {
  return (
    product.options.find((option) => option.name === "Colorway")?.values ?? []
  );
}

export function sizesOf(product: Product): string[] {
  return product.options.find((option) => option.name === "Size")?.values ?? [];
}
