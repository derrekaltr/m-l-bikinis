// Data facade: every page/action calls these functions. When Shopify
// credentials are absent, we serve the in-memory mock store with identical
// types; when SHIPPO_API_KEY is absent, shipping rates/labels are mocked too.

import {
  clearPendingLabel,
  getPendingLabel,
  mockAdjustInventory,
  mockFulfillOrder,
  mockGetOrder,
  mockGetShippingRates,
  mockListCustomers,
  mockListOrders,
  mockListProducts,
  mockPurchaseLabel,
  mockRecordLabel,
  setPendingLabel,
} from "./mock-store";
import {
  isShopifyConfigured,
  shopifyAdjustInventory,
  shopifyFulfillOrder,
  shopifyGetOrder,
  shopifyListCustomers,
  shopifyListOrders,
  shopifyListProducts,
} from "./shopify-admin";
import { isShippoConfigured, shippoGetRates, shippoPurchaseLabel } from "./shippo";
import type { Customer, Order, Product, PurchasedLabel, ShippingRate } from "./types";

export function isMockMode(): boolean {
  return !isShopifyConfigured();
}

export function getConnectionStatus(): { shopify: boolean; shippo: boolean; mock: boolean } {
  return {
    shopify: isShopifyConfigured(),
    shippo: isShippoConfigured(),
    mock: isMockMode(),
  };
}

// ─── Orders ───────────────────────────────────────────────────────────────────

export async function listOrders(): Promise<Order[]> {
  return isMockMode() ? mockListOrders() : shopifyListOrders();
}

export async function getOrder(id: string): Promise<Order | null> {
  return isMockMode() ? mockGetOrder(id) : shopifyGetOrder(id);
}

/**
 * Marks an order fulfilled. If a label was purchased for this order in this
 * session, its tracking info is pushed to Shopify so the customer receives
 * the shipping-confirmation email with the tracking link.
 */
export async function fulfillOrder(orderId: string): Promise<void> {
  const label = getPendingLabel(orderId);
  const tracking = label
    ? { trackingNumber: label.trackingNumber, trackingUrl: label.trackingUrl, carrier: label.carrier }
    : undefined;
  if (isMockMode()) {
    mockFulfillOrder(orderId, tracking);
  } else {
    await shopifyFulfillOrder(orderId, tracking);
    clearPendingLabel(orderId);
  }
}

// ─── Shipping (Shippo) ────────────────────────────────────────────────────────

export async function getShippingRates(orderId: string): Promise<ShippingRate[]> {
  const order = await getOrder(orderId);
  if (!order) throw new Error("Order not found");
  if (order.status !== "unfulfilled") throw new Error(`Order ${order.name} is not open for fulfillment`);
  if (!isShippoConfigured()) return mockGetShippingRates();
  return shippoGetRates(order.shippingAddress);
}

export async function purchaseLabel(orderId: string, rateId: string): Promise<PurchasedLabel> {
  if (isMockMode()) {
    if (!isShippoConfigured()) return mockPurchaseLabel(orderId, rateId);
    const label = await shippoPurchaseLabel(rateId);
    mockRecordLabel(orderId, label); // keep mock order record in sync
    return label;
  }
  if (!isShippoConfigured()) {
    // Shopify live but Shippo not connected: simulate a label so the flow works.
    const fake = mockGetShippingRates().find((r) => r.id === rateId);
    if (!fake) throw new Error("Unknown shipping rate");
    const trackingNumber = `94001118992233${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`;
    const label: PurchasedLabel = {
      labelUrl: `https://deliver.goshippo.com/demo/labels/${encodeURIComponent(orderId)}.pdf`,
      trackingNumber,
      trackingUrl: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
      carrier: fake.carrier,
      service: fake.service,
    };
    setPendingLabel(orderId, label);
    return label;
  }
  const label = await shippoPurchaseLabel(rateId);
  setPendingLabel(orderId, label);
  return label;
}

export function getPurchasedLabel(orderId: string): PurchasedLabel | undefined {
  return getPendingLabel(orderId);
}

// ─── Inventory / products ─────────────────────────────────────────────────────

export async function listProducts(): Promise<Product[]> {
  return isMockMode() ? mockListProducts() : shopifyListProducts();
}

export async function adjustInventory(inventoryItemId: string, delta: number): Promise<void> {
  if (isMockMode()) {
    mockAdjustInventory(inventoryItemId, delta);
  } else {
    await shopifyAdjustInventory(inventoryItemId, delta);
  }
}

// ─── Customers ────────────────────────────────────────────────────────────────

export async function listCustomers(): Promise<Customer[]> {
  return isMockMode() ? mockListCustomers() : shopifyListCustomers();
}
