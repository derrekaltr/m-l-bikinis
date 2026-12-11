// In-memory mock data store used when Shopify credentials are absent.
// A module-level singleton stashed on globalThis so it survives route-handler
// and server-action invocations (and HMR reloads) within a dev session.

import type {
  Address,
  Customer,
  LineItem,
  Order,
  Product,
  PurchasedLabel,
  ShippingRate,
  TrackingInfo,
} from "./types";

export interface MockStore {
  orders: Order[];
  products: Product[];
  customers: Customer[];
  /** Labels purchased but not yet pushed to a fulfillment (also used in live
   *  Shippo mode so "Mark fulfilled" can pick up the tracking server-side). */
  pendingLabels: Map<string, PurchasedLabel>;
}

function daysAgo(days: number, hour = 10, minute = 24): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

let lineItemSeq = 0;
function li(title: string, size: string, color: string, sku: string, unitPrice: number, quantity = 1): LineItem {
  lineItemSeq += 1;
  return {
    id: `li-${lineItemSeq}`,
    title,
    variantTitle: `${size} / ${color}`,
    sku: `${sku}-${size}`,
    quantity,
    unitPrice,
  };
}

function addr(name: string, line1: string, city: string, state: string, zip: string, line2?: string): Address {
  return { name, line1, line2, city, state, zip, country: "US" };
}

interface SeedOrderInput {
  number: number;
  createdDaysAgo: number;
  hour?: number;
  customerName: string;
  email: string;
  address: Address;
  items: LineItem[];
  shippingPaid: number;
  status: Order["status"];
  fulfilledDaysAgo?: number;
  tracking?: { number: string; carrier: string };
}

function seedOrder(input: SeedOrderInput): Order {
  const subtotal = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const total = subtotal + input.shippingPaid;
  const createdAt = daysAgo(input.createdDaysAgo, input.hour ?? 10);
  const timeline = [
    { at: createdAt, label: `Order placed via online store` },
    { at: createdAt, label: `Payment of $${total.toFixed(2)} captured` },
  ];
  const order: Order = {
    id: String(input.number),
    name: `#${input.number}`,
    createdAt,
    status: input.status,
    customerName: input.customerName,
    email: input.email,
    shippingAddress: input.address,
    lineItems: input.items,
    subtotal,
    shippingPaid: input.shippingPaid,
    total,
    timeline,
  };
  if (input.status === "fulfilled" && input.fulfilledDaysAgo !== undefined) {
    const fulfilledAt = daysAgo(input.fulfilledDaysAgo, 15);
    order.fulfilledAt = fulfilledAt;
    if (input.tracking) {
      order.trackingNumber = input.tracking.number;
      order.carrier = input.tracking.carrier;
      order.trackingUrl = `https://tools.usps.com/go/TrackConfirmAction?tLabels=${input.tracking.number}`;
    }
    timeline.push({
      at: fulfilledAt,
      label: input.tracking
        ? `Fulfilled — tracking ${input.tracking.number} (${input.tracking.carrier}) sent to customer`
        : "Fulfilled",
    });
  }
  if (input.status === "cancelled") {
    timeline.push({ at: daysAgo(input.createdDaysAgo - 1, 9), label: "Order cancelled — customer request" });
  }
  if (input.status === "refunded") {
    timeline.push({ at: daysAgo(Math.max(0, input.createdDaysAgo - 2), 11), label: "Order refunded in full" });
  }
  return order;
}

function variant(productSku: string, size: string, price: number, inventory: number) {
  return {
    id: `var-${productSku}-${size}`,
    title: size,
    sku: `${productSku}-${size}`,
    price,
    inventory,
    inventoryItemId: `inv-${productSku}-${size}`,
  };
}

function seedProducts(): Product[] {
  const sizes = (sku: string, price: number, counts: number[]) =>
    ["XS", "S", "M", "L", "XL"].map((size, i) => variant(sku, size, price, counts[i]));
  return [
    { id: "prod-1", title: "The Sofia Set — Honey", variants: sizes("MEL-SOF-HON", 128, [8, 12, 3, 9, 6]) },
    { id: "prod-2", title: "The Sofia Set — Noir", variants: sizes("MEL-SOF-NOR", 128, [6, 14, 11, 4, 7]) },
    { id: "prod-3", title: "The Marina Top — Sea Salt", variants: sizes("MEL-MAR-SEA", 64, [10, 18, 15, 12, 2]) },
    { id: "prod-4", title: "The Luna Bottom — Sea Salt", variants: sizes("MEL-LUN-SEA", 58, [9, 16, 13, 11, 5]) },
    { id: "prod-5", title: "The Capri One-Piece — Sandstone", variants: sizes("MEL-CAP-SAN", 142, [5, 2, 8, 7, 4]) },
    { id: "prod-6", title: "The Isla Set — Palm", variants: sizes("MEL-ISL-PAL", 118, [7, 9, 12, 6, 0]) },
  ];
}

function seedCustomers(): Customer[] {
  return [
    { id: "cust-1", name: "Ava Delgado", email: "ava.delgado@example.com", location: "Miami, FL", ordersCount: 3, totalSpent: 402.35, createdAt: daysAgo(74) },
    { id: "cust-2", name: "Brooke Tanner", email: "brooke.t@example.com", location: "San Diego, CA", ordersCount: 2, totalSpent: 262.9, createdAt: daysAgo(51) },
    { id: "cust-3", name: "Camila Reyes", email: "camila.reyes@example.com", location: "Austin, TX", ordersCount: 1, totalSpent: 136.9, createdAt: daysAgo(18) },
    { id: "cust-4", name: "Danielle Osei", email: "dosei@example.com", location: "Brooklyn, NY", ordersCount: 2, totalSpent: 311.8, createdAt: daysAgo(43) },
    { id: "cust-5", name: "Emily Whitfield", email: "em.whitfield@example.com", location: "Charleston, SC", ordersCount: 1, totalSpent: 72.9, createdAt: daysAgo(9) },
    { id: "cust-6", name: "Farrah Nassar", email: "farrah.n@example.com", location: "Los Angeles, CA", ordersCount: 2, totalSpent: 298.45, createdAt: daysAgo(33) },
    { id: "cust-7", name: "Gabriela Fonseca", email: "gabi.fonseca@example.com", location: "Tampa, FL", ordersCount: 1, totalSpent: 170.35, createdAt: daysAgo(6) },
    { id: "cust-8", name: "Harper Lindqvist", email: "harper.l@example.com", location: "Honolulu, HI", ordersCount: 1, totalSpent: 126.9, createdAt: daysAgo(2) },
  ];
}

function seedOrders(): Order[] {
  return [
    seedOrder({
      number: 1012,
      createdDaysAgo: 0,
      hour: 8,
      customerName: "Harper Lindqvist",
      email: "harper.l@example.com",
      address: addr("Harper Lindqvist", "1415 Kalākaua Ave", "Honolulu", "HI", "96826", "Apt 12B"),
      items: [li("The Isla Set", "M", "Palm", "MEL-ISL-PAL", 118)],
      shippingPaid: 8.9,
      status: "unfulfilled",
    }),
    seedOrder({
      number: 1011,
      createdDaysAgo: 0,
      hour: 7,
      customerName: "Ava Delgado",
      email: "ava.delgado@example.com",
      address: addr("Ava Delgado", "214 NW 25th St", "Miami", "FL", "33127"),
      items: [
        li("The Sofia Set", "M", "Honey", "MEL-SOF-HON", 128),
        li("The Marina Top", "S", "Sea Salt", "MEL-MAR-SEA", 64),
      ],
      shippingPaid: 0,
      status: "unfulfilled",
    }),
    seedOrder({
      number: 1010,
      createdDaysAgo: 1,
      hour: 19,
      customerName: "Gabriela Fonseca",
      email: "gabi.fonseca@example.com",
      address: addr("Gabriela Fonseca", "907 W Platt St", "Tampa", "FL", "33606"),
      items: [
        li("The Capri One-Piece", "S", "Sandstone", "MEL-CAP-SAN", 142),
      ],
      shippingPaid: 5.45,
      status: "unfulfilled",
    }),
    seedOrder({
      number: 1009,
      createdDaysAgo: 1,
      hour: 12,
      customerName: "Danielle Osei",
      email: "dosei@example.com",
      address: addr("Danielle Osei", "488 Bergen St", "Brooklyn", "NY", "11217", "Unit 3"),
      items: [
        li("The Marina Top", "M", "Sea Salt", "MEL-MAR-SEA", 64),
        li("The Luna Bottom", "M", "Sea Salt", "MEL-LUN-SEA", 58),
      ],
      shippingPaid: 8.9,
      status: "unfulfilled",
    }),
    seedOrder({
      number: 1008,
      createdDaysAgo: 2,
      hour: 16,
      customerName: "Brooke Tanner",
      email: "brooke.t@example.com",
      address: addr("Brooke Tanner", "3722 Mission Blvd", "San Diego", "CA", "92109"),
      items: [li("The Sofia Set", "L", "Noir", "MEL-SOF-NOR", 128)],
      shippingPaid: 5.45,
      status: "unfulfilled",
    }),
    seedOrder({
      number: 1007,
      createdDaysAgo: 3,
      hour: 9,
      customerName: "Emily Whitfield",
      email: "em.whitfield@example.com",
      address: addr("Emily Whitfield", "61 Tradd St", "Charleston", "SC", "29401"),
      items: [li("The Marina Top", "XL", "Sea Salt", "MEL-MAR-SEA", 64)],
      shippingPaid: 8.9,
      status: "unfulfilled",
    }),
    seedOrder({
      number: 1006,
      createdDaysAgo: 5,
      hour: 14,
      customerName: "Farrah Nassar",
      email: "farrah.n@example.com",
      address: addr("Farrah Nassar", "8205 Melrose Ave", "Los Angeles", "CA", "90046", "Apt 204"),
      items: [
        li("The Sofia Set", "S", "Honey", "MEL-SOF-HON", 128),
        li("The Luna Bottom", "S", "Sea Salt", "MEL-LUN-SEA", 58, 2),
      ],
      shippingPaid: 0,
      status: "refunded",
    }),
    seedOrder({
      number: 1005,
      createdDaysAgo: 7,
      hour: 11,
      customerName: "Camila Reyes",
      email: "camila.reyes@example.com",
      address: addr("Camila Reyes", "1604 S 1st St", "Austin", "TX", "78704"),
      items: [li("The Sofia Set", "M", "Noir", "MEL-SOF-NOR", 128)],
      shippingPaid: 8.9,
      status: "fulfilled",
      fulfilledDaysAgo: 6,
      tracking: { number: "9400111899223387420011", carrier: "USPS" },
    }),
    seedOrder({
      number: 1004,
      createdDaysAgo: 9,
      hour: 17,
      customerName: "Danielle Osei",
      email: "dosei@example.com",
      address: addr("Danielle Osei", "488 Bergen St", "Brooklyn", "NY", "11217", "Unit 3"),
      items: [
        li("The Capri One-Piece", "M", "Sandstone", "MEL-CAP-SAN", 142),
        li("The Marina Top", "S", "Sea Salt", "MEL-MAR-SEA", 64),
      ],
      shippingPaid: 0,
      status: "fulfilled",
      fulfilledDaysAgo: 8,
      tracking: { number: "9400111899223387415530", carrier: "USPS" },
    }),
    seedOrder({
      number: 1003,
      createdDaysAgo: 12,
      hour: 20,
      customerName: "Ava Delgado",
      email: "ava.delgado@example.com",
      address: addr("Ava Delgado", "214 NW 25th St", "Miami", "FL", "33127"),
      items: [li("The Isla Set", "S", "Palm", "MEL-ISL-PAL", 118)],
      shippingPaid: 8.9,
      status: "fulfilled",
      fulfilledDaysAgo: 11,
      tracking: { number: "9400111899223387402218", carrier: "USPS" },
    }),
    seedOrder({
      number: 1002,
      createdDaysAgo: 15,
      hour: 13,
      customerName: "Brooke Tanner",
      email: "brooke.t@example.com",
      address: addr("Brooke Tanner", "3722 Mission Blvd", "San Diego", "CA", "92109"),
      items: [li("The Sofia Set", "S", "Honey", "MEL-SOF-HON", 128)],
      shippingPaid: 5.45,
      status: "cancelled",
    }),
    seedOrder({
      number: 1001,
      createdDaysAgo: 18,
      hour: 10,
      customerName: "Ava Delgado",
      email: "ava.delgado@example.com",
      address: addr("Ava Delgado", "214 NW 25th St", "Miami", "FL", "33127"),
      items: [
        li("The Marina Top", "M", "Sea Salt", "MEL-MAR-SEA", 64),
        li("The Luna Bottom", "M", "Sea Salt", "MEL-LUN-SEA", 58),
      ],
      shippingPaid: 5.45,
      status: "fulfilled",
      fulfilledDaysAgo: 17,
      tracking: { number: "9400111899223387391104", carrier: "USPS" },
    }),
  ];
}

function createStore(): MockStore {
  return {
    orders: seedOrders(),
    products: seedProducts(),
    customers: seedCustomers(),
    pendingLabels: new Map(),
  };
}

const globalForMock = globalThis as unknown as { __melMockStore?: MockStore };

export function getMockStore(): MockStore {
  if (!globalForMock.__melMockStore) {
    globalForMock.__melMockStore = createStore();
  }
  return globalForMock.__melMockStore;
}

// ─── Mock operations (mirror the real client signatures) ─────────────────────

export function mockListOrders(): Order[] {
  return [...getMockStore().orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function mockGetOrder(id: string): Order | null {
  return getMockStore().orders.find((o) => o.id === id) ?? null;
}

export function mockGetShippingRates(): ShippingRate[] {
  return [
    {
      id: "mock-rate-usps-ground",
      carrier: "USPS",
      service: "Ground Advantage",
      amount: 5.45,
      currency: "USD",
      estimatedDays: 3,
    },
    {
      id: "mock-rate-usps-priority",
      carrier: "USPS",
      service: "Priority Mail",
      amount: 8.9,
      currency: "USD",
      estimatedDays: 2,
    },
  ];
}

export function mockPurchaseLabel(orderId: string, rateId: string): PurchasedLabel {
  const store = getMockStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) throw new Error(`Order ${orderId} not found`);
  const rate = mockGetShippingRates().find((r) => r.id === rateId);
  if (!rate) throw new Error("Unknown shipping rate");

  const trackingNumber = `94001118992233${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
  const label: PurchasedLabel = {
    labelUrl: `https://deliver.goshippo.com/demo/labels/mel-${orderId}.pdf`,
    trackingNumber,
    trackingUrl: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
    carrier: rate.carrier,
    service: rate.service,
  };
  order.labelUrl = label.labelUrl;
  order.trackingNumber = label.trackingNumber;
  order.trackingUrl = label.trackingUrl;
  order.carrier = label.carrier;
  order.timeline.push({
    at: new Date().toISOString(),
    label: `Shipping label purchased — ${rate.carrier} ${rate.service} ($${rate.amount.toFixed(2)})`,
  });
  store.pendingLabels.set(orderId, label);
  return label;
}

/** Records an externally purchased label (live Shippo) on a mock order. */
export function mockRecordLabel(orderId: string, label: PurchasedLabel): void {
  const store = getMockStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) throw new Error(`Order ${orderId} not found`);
  order.labelUrl = label.labelUrl;
  order.trackingNumber = label.trackingNumber;
  order.trackingUrl = label.trackingUrl;
  order.carrier = label.carrier;
  order.timeline.push({
    at: new Date().toISOString(),
    label: `Shipping label purchased — ${label.carrier}${label.service ? ` ${label.service}` : ""}`,
  });
  store.pendingLabels.set(orderId, label);
}

export function mockFulfillOrder(orderId: string, tracking?: TrackingInfo): Order {
  const store = getMockStore();
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) throw new Error(`Order ${orderId} not found`);
  if (order.status !== "unfulfilled") throw new Error(`Order ${order.name} is not open for fulfillment`);

  const info: TrackingInfo | undefined =
    tracking ??
    (order.trackingNumber
      ? { trackingNumber: order.trackingNumber, trackingUrl: order.trackingUrl, carrier: order.carrier }
      : undefined);

  order.status = "fulfilled";
  order.fulfilledAt = new Date().toISOString();
  if (info) {
    order.trackingNumber = info.trackingNumber;
    order.trackingUrl = info.trackingUrl;
    order.carrier = info.carrier;
  }
  order.timeline.push({
    at: order.fulfilledAt,
    label: info
      ? `Fulfilled — tracking ${info.trackingNumber}${info.carrier ? ` (${info.carrier})` : ""} pushed to Shopify, customer notified`
      : "Fulfilled — customer notified",
  });
  store.pendingLabels.delete(orderId);

  // Decrement inventory for the picked items.
  for (const item of order.lineItems) {
    for (const product of store.products) {
      const v = product.variants.find((pv) => pv.sku === item.sku);
      if (v) v.inventory = Math.max(0, v.inventory - item.quantity);
    }
  }
  return order;
}

export function mockListProducts(): Product[] {
  return getMockStore().products;
}

export function mockAdjustInventory(inventoryItemId: string, delta: number): number {
  const store = getMockStore();
  for (const product of store.products) {
    const v = product.variants.find((pv) => pv.inventoryItemId === inventoryItemId);
    if (v) {
      v.inventory = Math.max(0, v.inventory + delta);
      return v.inventory;
    }
  }
  throw new Error(`Inventory item ${inventoryItemId} not found`);
}

export function mockListCustomers(): Customer[] {
  return getMockStore().customers;
}

// Label cache shared with live mode (survives across server-action calls).
export function setPendingLabel(orderId: string, label: PurchasedLabel): void {
  getMockStore().pendingLabels.set(orderId, label);
}

export function getPendingLabel(orderId: string): PurchasedLabel | undefined {
  return getMockStore().pendingLabels.get(orderId);
}

export function clearPendingLabel(orderId: string): void {
  getMockStore().pendingLabels.delete(orderId);
}
