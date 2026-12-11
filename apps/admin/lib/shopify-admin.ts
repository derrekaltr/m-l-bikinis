// Shopify Admin API client (GraphQL, API version 2025-01).
// Shopify is the system of record: orders, products/inventory, customers.

import type {
  Address,
  Customer,
  Order,
  OrderStatus,
  Product,
  TrackingInfo,
} from "./types";

const API_VERSION = "2025-01";

export interface ShopifyConfig {
  domain: string;
  /** Static admin token (legacy custom apps). */
  token?: string;
  /** Dev Dashboard app credentials — tokens are minted via the client credentials grant. */
  clientId?: string;
  clientSecret?: string;
}

export function getShopifyConfig(): ShopifyConfig | null {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
  const clientId = process.env.SHOPIFY_CLIENT_ID;
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;
  if (!domain) return null;
  if (!token && !(clientId && clientSecret)) return null;
  return { domain, token, clientId, clientSecret };
}

export function isShopifyConfigured(): boolean {
  return getShopifyConfig() !== null;
}

// Client-credentials tokens last 24h; cache on globalThis so every route
// handler and server action shares one token, refreshed 5 minutes early.
interface CachedToken {
  token: string;
  expiresAt: number;
}

const tokenCache = globalThis as unknown as { __melAdminToken?: CachedToken };

async function getAccessToken(config: ShopifyConfig): Promise<string> {
  if (config.token) return config.token;
  const cached = tokenCache.__melAdminToken;
  if (cached && cached.expiresAt > Date.now()) return cached.token;
  const res = await fetch(`https://${config.domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: config.clientId,
      client_secret: config.clientSecret,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Shopify token mint failed (HTTP ${res.status}): ${await res.text()}`);
  }
  const json = (await res.json()) as { access_token: string; expires_in: number };
  tokenCache.__melAdminToken = {
    token: json.access_token,
    expiresAt: Date.now() + (json.expires_in - 300) * 1000,
  };
  return json.access_token;
}

async function shopifyGraphql<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const config = getShopifyConfig();
  if (!config) {
    throw new Error(
      "Shopify is not configured (set SHOPIFY_STORE_DOMAIN plus SHOPIFY_ADMIN_ACCESS_TOKEN or SHOPIFY_CLIENT_ID/SHOPIFY_CLIENT_SECRET)",
    );
  }
  const accessToken = await getAccessToken(config);
  const res = await fetch(`https://${config.domain}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": accessToken,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Shopify API HTTP ${res.status}: ${await res.text()}`);
  }
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) {
    throw new Error(`Shopify GraphQL error: ${json.errors.map((e) => e.message).join("; ")}`);
  }
  if (!json.data) throw new Error("Shopify GraphQL response contained no data");
  return json.data;
}

// ─── Response shapes ──────────────────────────────────────────────────────────

interface MoneyBag {
  shopMoney: { amount: string };
}

interface GqlAddress {
  name: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  provinceCode: string | null;
  zip: string | null;
  countryCodeV2: string | null;
  phone: string | null;
}

interface GqlLineItem {
  id: string;
  title: string;
  variantTitle: string | null;
  sku: string | null;
  quantity: number;
  originalUnitPriceSet: MoneyBag;
}

interface GqlFulfillment {
  createdAt: string;
  trackingInfo: { number: string | null; url: string | null; company: string | null }[];
}

interface GqlOrder {
  id: string;
  name: string;
  createdAt: string;
  cancelledAt: string | null;
  displayFulfillmentStatus: string;
  displayFinancialStatus: string | null;
  email: string | null;
  customer: { displayName: string } | null;
  totalPriceSet: MoneyBag;
  subtotalPriceSet: MoneyBag | null;
  totalShippingPriceSet: MoneyBag;
  shippingAddress: GqlAddress | null;
  lineItems: { nodes: GqlLineItem[] };
  fulfillments: GqlFulfillment[];
}

const ORDER_FIELDS = /* GraphQL */ `
  id
  name
  createdAt
  cancelledAt
  displayFulfillmentStatus
  displayFinancialStatus
  email
  customer { displayName }
  totalPriceSet { shopMoney { amount } }
  subtotalPriceSet { shopMoney { amount } }
  totalShippingPriceSet { shopMoney { amount } }
  shippingAddress {
    name
    address1
    address2
    city
    provinceCode
    zip
    countryCodeV2
    phone
  }
  lineItems(first: 50) {
    nodes {
      id
      title
      variantTitle
      sku
      quantity
      originalUnitPriceSet { shopMoney { amount } }
    }
  }
  fulfillments(first: 10) {
    createdAt
    trackingInfo { number url company }
  }
`;

// ─── Mappers ──────────────────────────────────────────────────────────────────

function money(bag: MoneyBag | null | undefined): number {
  return bag ? Number.parseFloat(bag.shopMoney.amount) : 0;
}

function mapStatus(order: GqlOrder): OrderStatus {
  if (order.cancelledAt) return "cancelled";
  if (order.displayFinancialStatus === "REFUNDED") return "refunded";
  if (order.displayFulfillmentStatus === "FULFILLED") return "fulfilled";
  return "unfulfilled";
}

function mapAddress(a: GqlAddress | null, fallbackName: string): Address {
  return {
    name: a?.name ?? fallbackName,
    line1: a?.address1 ?? "",
    line2: a?.address2 ?? undefined,
    city: a?.city ?? "",
    state: a?.provinceCode ?? "",
    zip: a?.zip ?? "",
    country: a?.countryCodeV2 ?? "US",
    phone: a?.phone ?? undefined,
  };
}

function mapOrder(o: GqlOrder): Order {
  const customerName = o.customer?.displayName ?? o.shippingAddress?.name ?? "Guest";
  const latestFulfillment = o.fulfillments[o.fulfillments.length - 1];
  const tracking = latestFulfillment?.trackingInfo[0];
  const timeline = [{ at: o.createdAt, label: "Order placed via online store" }];
  for (const f of o.fulfillments) {
    const t = f.trackingInfo[0];
    timeline.push({
      at: f.createdAt,
      label: t?.number ? `Fulfilled — tracking ${t.number}${t.company ? ` (${t.company})` : ""}` : "Fulfilled",
    });
  }
  return {
    id: o.id,
    name: o.name,
    createdAt: o.createdAt,
    status: mapStatus(o),
    customerName,
    email: o.email ?? "",
    shippingAddress: mapAddress(o.shippingAddress, customerName),
    lineItems: o.lineItems.nodes.map((item) => ({
      id: item.id,
      title: item.title,
      variantTitle: item.variantTitle ?? "",
      sku: item.sku ?? "",
      quantity: item.quantity,
      unitPrice: money(item.originalUnitPriceSet),
    })),
    subtotal: money(o.subtotalPriceSet),
    shippingPaid: money(o.totalShippingPriceSet),
    total: money(o.totalPriceSet),
    trackingNumber: tracking?.number ?? undefined,
    trackingUrl: tracking?.url ?? undefined,
    carrier: tracking?.company ?? undefined,
    fulfilledAt: latestFulfillment?.createdAt,
    timeline,
  };
}

// ─── Operations ───────────────────────────────────────────────────────────────

export async function shopifyListOrders(): Promise<Order[]> {
  const data = await shopifyGraphql<{ orders: { nodes: GqlOrder[] } }>(
    /* GraphQL */ `
      query AdminListOrders {
        orders(first: 100, reverse: true, sortKey: CREATED_AT) {
          nodes { ${ORDER_FIELDS} }
        }
      }
    `,
  );
  return data.orders.nodes.map(mapOrder);
}

export async function shopifyGetOrder(id: string): Promise<Order | null> {
  const data = await shopifyGraphql<{ order: GqlOrder | null }>(
    /* GraphQL */ `
      query AdminGetOrder($id: ID!) {
        order(id: $id) { ${ORDER_FIELDS} }
      }
    `,
    { id },
  );
  return data.order ? mapOrder(data.order) : null;
}

/**
 * Marks an order fulfilled via fulfillmentCreate (the 2025-01 successor to
 * fulfillmentCreateV2). Attaching trackingInfo with notifyCustomer: true makes
 * Shopify send the customer the shipping-confirmation email with tracking.
 */
export async function shopifyFulfillOrder(orderId: string, tracking?: TrackingInfo): Promise<void> {
  const data = await shopifyGraphql<{
    order: { fulfillmentOrders: { nodes: { id: string; status: string }[] } } | null;
  }>(
    /* GraphQL */ `
      query AdminFulfillmentOrders($id: ID!) {
        order(id: $id) {
          fulfillmentOrders(first: 10) {
            nodes { id status }
          }
        }
      }
    `,
    { id: orderId },
  );
  const openFulfillmentOrders =
    data.order?.fulfillmentOrders.nodes.filter((fo) => fo.status === "OPEN" || fo.status === "IN_PROGRESS") ?? [];
  if (openFulfillmentOrders.length === 0) {
    throw new Error("No open fulfillment orders — this order may already be fulfilled.");
  }

  const fulfillment: Record<string, unknown> = {
    lineItemsByFulfillmentOrder: openFulfillmentOrders.map((fo) => ({ fulfillmentOrderId: fo.id })),
    notifyCustomer: true,
  };
  if (tracking) {
    fulfillment.trackingInfo = {
      number: tracking.trackingNumber,
      url: tracking.trackingUrl,
      company: tracking.carrier,
    };
  }

  const result = await shopifyGraphql<{
    fulfillmentCreate: {
      fulfillment: { id: string } | null;
      userErrors: { field: string[] | null; message: string }[];
    };
  }>(
    /* GraphQL */ `
      mutation AdminFulfillmentCreate($fulfillment: FulfillmentInput!) {
        fulfillmentCreate(fulfillment: $fulfillment) {
          fulfillment { id }
          userErrors { field message }
        }
      }
    `,
    { fulfillment },
  );
  const errors = result.fulfillmentCreate.userErrors;
  if (errors.length > 0) {
    throw new Error(`Shopify fulfillment failed: ${errors.map((e) => e.message).join("; ")}`);
  }
}

interface GqlProduct {
  id: string;
  title: string;
  variants: {
    nodes: {
      id: string;
      title: string;
      sku: string | null;
      price: string;
      inventoryQuantity: number | null;
      inventoryItem: { id: string };
    }[];
  };
}

export async function shopifyListProducts(): Promise<Product[]> {
  const data = await shopifyGraphql<{ products: { nodes: GqlProduct[] } }>(
    /* GraphQL */ `
      query AdminListProducts {
        products(first: 100, sortKey: TITLE) {
          nodes {
            id
            title
            variants(first: 50) {
              nodes {
                id
                title
                sku
                price
                inventoryQuantity
                inventoryItem { id }
              }
            }
          }
        }
      }
    `,
  );
  return data.products.nodes.map((p) => ({
    id: p.id,
    title: p.title,
    variants: p.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      sku: v.sku ?? "",
      price: Number.parseFloat(v.price),
      inventory: v.inventoryQuantity ?? 0,
      inventoryItemId: v.inventoryItem.id,
    })),
  }));
}

/** Adjusts available quantity at the store's first location by `delta`. */
export async function shopifyAdjustInventory(inventoryItemId: string, delta: number): Promise<void> {
  const loc = await shopifyGraphql<{ locations: { nodes: { id: string }[] } }>(
    /* GraphQL */ `
      query AdminFirstLocation {
        locations(first: 1) {
          nodes { id }
        }
      }
    `,
  );
  const locationId = loc.locations.nodes[0]?.id;
  if (!locationId) throw new Error("No Shopify location found for inventory adjustment");

  const result = await shopifyGraphql<{
    inventoryAdjustQuantities: { userErrors: { message: string }[] };
  }>(
    /* GraphQL */ `
      mutation AdminAdjustInventory($input: InventoryAdjustQuantitiesInput!) {
        inventoryAdjustQuantities(input: $input) {
          userErrors { field message }
        }
      }
    `,
    {
      input: {
        reason: "correction",
        name: "available",
        changes: [{ inventoryItemId, locationId, delta }],
      },
    },
  );
  const errors = result.inventoryAdjustQuantities.userErrors;
  if (errors.length > 0) {
    throw new Error(`Inventory adjustment failed: ${errors.map((e) => e.message).join("; ")}`);
  }
}

export async function shopifyListCustomers(): Promise<Customer[]> {
  const data = await shopifyGraphql<{
    customers: {
      nodes: {
        id: string;
        displayName: string;
        email: string | null;
        numberOfOrders: string;
        amountSpent: { amount: string };
        createdAt: string;
        defaultAddress: { city: string | null; provinceCode: string | null } | null;
      }[];
    };
  }>(
    /* GraphQL */ `
      query AdminListCustomers {
        customers(first: 100, sortKey: CREATED_AT, reverse: true) {
          nodes {
            id
            displayName
            email
            numberOfOrders
            amountSpent { amount }
            createdAt
            defaultAddress { city provinceCode }
          }
        }
      }
    `,
  );
  return data.customers.nodes.map((c) => ({
    id: c.id,
    name: c.displayName,
    email: c.email ?? "",
    location: c.defaultAddress?.city
      ? `${c.defaultAddress.city}${c.defaultAddress.provinceCode ? `, ${c.defaultAddress.provinceCode}` : ""}`
      : undefined,
    ordersCount: Number.parseInt(c.numberOfOrders, 10) || 0,
    totalSpent: Number.parseFloat(c.amountSpent.amount) || 0,
    createdAt: c.createdAt,
  }));
}
