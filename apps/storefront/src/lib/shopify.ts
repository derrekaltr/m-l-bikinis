/**
 * Shopify Storefront API client (GraphQL over fetch, API version 2025-01).
 *
 * MOCK MODE: when SHOPIFY_STORE_DOMAIN / SHOPIFY_STOREFRONT_ACCESS_TOKEN are
 * absent, every function transparently serves the seeded catalog from
 * ./mock-data with identical TypeScript types, and checkout resolves to the
 * local /checkout demo page instead of a Shopify checkoutUrl.
 */

import { gradientFor } from "./colorways";
import { getMockProduct, getMockProducts } from "./mock-data";
import type {
  Money,
  Product,
  ProductImage,
  ProductVariant,
  SelectedOption,
} from "./types";

const API_VERSION = "2025-01";

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const accessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

export const isShopifyConfigured = Boolean(domain && accessToken);

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function shopifyFetch<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  if (!domain || !accessToken) {
    throw new Error(
      "Shopify is not configured. Set SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_ACCESS_TOKEN.",
    );
  }

  const response = await fetch(
    `https://${domain}/api/${API_VERSION}/graphql.json`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": accessToken,
      },
      body: JSON.stringify({ query, variables }),
      // Product data is fine to cache briefly at the framework level.
      next: { revalidate: 60 },
    },
  );

  if (!response.ok) {
    throw new Error(`Shopify request failed: ${response.status}`);
  }

  const json = (await response.json()) as GraphQLResponse<T>;
  if (json.errors?.length) {
    throw new Error(`Shopify GraphQL error: ${json.errors[0].message}`);
  }
  if (!json.data) {
    throw new Error("Shopify GraphQL error: empty response");
  }
  return json.data;
}

/* ------------------------------------------------------------------ */
/* Raw Shopify response shapes                                         */
/* ------------------------------------------------------------------ */

interface RawImage {
  id: string | null;
  url: string;
  altText: string | null;
}

interface RawVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: Money;
  selectedOptions: SelectedOption[];
}

interface RawProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  tags: string[];
  priceRange: {
    minVariantPrice: Money;
    maxVariantPrice: Money;
  };
  options: Array<{ name: string; values: string[] }>;
  images: { edges: Array<{ node: RawImage }> };
  variants: { edges: Array<{ node: RawVariant }> };
}

const PRODUCT_FRAGMENT = /* GraphQL */ `
  fragment ProductFields on Product {
    id
    handle
    title
    description
    tags
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
      maxVariantPrice {
        amount
        currencyCode
      }
    }
    options {
      name
      values
    }
    images(first: 10) {
      edges {
        node {
          id
          url
          altText
        }
      }
    }
    variants(first: 50) {
      edges {
        node {
          id
          title
          availableForSale
          price {
            amount
            currencyCode
          }
          selectedOptions {
            name
            value
          }
        }
      }
    }
  }
`;

function reshapeProduct(raw: RawProduct): Product {
  let images: ProductImage[] = raw.images.edges.map(({ node }, index) => ({
    id: node.id ?? `${raw.handle}-image-${index}`,
    url: node.url,
    altText: node.altText ?? raw.title,
  }));

  // Until product photography exists, fall back to the brand's colorway
  // gradients so live products never render an empty image frame.
  if (images.length === 0) {
    const colorways =
      raw.options.find((o) => o.name.toLowerCase() === "colorway")?.values ?? [];
    images = (colorways.length > 0 ? colorways : ["Honey"]).map((colorway) => ({
      id: `${raw.handle}-${colorway.toLowerCase()}-gradient`,
      altText: `${raw.title} in ${colorway}`,
      gradient: gradientFor(colorway),
    }));
  }

  const variants: ProductVariant[] = raw.variants.edges.map(
    ({ node }) => node,
  );

  return {
    id: raw.id,
    handle: raw.handle,
    title: raw.title,
    description: raw.description,
    tags: raw.tags,
    priceRange: raw.priceRange,
    options: raw.options,
    variants,
    images,
    fitNotes:
      "True to size. Double-lined matte lycra with a brushed interior finish.",
  };
}

/* ------------------------------------------------------------------ */
/* Public data layer                                                   */
/* ------------------------------------------------------------------ */

export async function getProducts(): Promise<Product[]> {
  if (!isShopifyConfigured) {
    return getMockProducts();
  }

  const data = await shopifyFetch<{
    products: { edges: Array<{ node: RawProduct }> };
  }>(
    `${PRODUCT_FRAGMENT}
    query Products {
      products(first: 24, sortKey: CREATED_AT, reverse: true) {
        edges {
          node {
            ...ProductFields
          }
        }
      }
    }`,
  );

  return data.products.edges.map(({ node }) => reshapeProduct(node));
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  if (!isShopifyConfigured) {
    return getMockProduct(handle);
  }

  const data = await shopifyFetch<{ product: RawProduct | null }>(
    `${PRODUCT_FRAGMENT}
    query ProductByHandle($handle: String!) {
      product(handle: $handle) {
        ...ProductFields
      }
    }`,
    { handle },
  );

  return data.product ? reshapeProduct(data.product) : undefined;
}

export interface CheckoutLineInput {
  merchandiseId: string;
  quantity: number;
}

/**
 * Creates a Shopify cart via cartCreate and returns its hosted checkoutUrl.
 * In mock mode, returns the local /checkout demo route instead.
 */
export async function createCheckout(
  lines: CheckoutLineInput[],
): Promise<{ url: string; mock: boolean }> {
  if (!isShopifyConfigured) {
    return { url: "/checkout", mock: true };
  }

  const data = await shopifyFetch<{
    cartCreate: {
      cart: { checkoutUrl: string } | null;
      userErrors: Array<{ message: string }>;
    };
  }>(
    /* GraphQL */ `
      mutation CartCreate($lines: [CartLineInput!]!) {
        cartCreate(input: { lines: $lines }) {
          cart {
            checkoutUrl
          }
          userErrors {
            message
          }
        }
      }
    `,
    { lines },
  );

  const { cart, userErrors } = data.cartCreate;
  if (!cart || userErrors.length > 0) {
    throw new Error(
      `cartCreate failed: ${userErrors[0]?.message ?? "no cart returned"}`,
    );
  }

  return { url: cart.checkoutUrl, mock: false };
}
