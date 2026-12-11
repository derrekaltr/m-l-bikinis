// Shared domain types used by both the real Shopify/Shippo clients and the
// in-memory mock store, so the UI is identical in either mode.

export type OrderStatus = "unfulfilled" | "fulfilled" | "cancelled" | "refunded";

export interface Address {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone?: string;
}

export interface LineItem {
  id: string;
  title: string;
  /** Variant options joined, e.g. "M / Honey" */
  variantTitle: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface TimelineEvent {
  at: string; // ISO timestamp
  label: string;
}

export interface Order {
  id: string;
  /** Display name, e.g. "#1001" */
  name: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  email: string;
  shippingAddress: Address;
  lineItems: LineItem[];
  subtotal: number;
  shippingPaid: number;
  total: number;
  trackingNumber?: string;
  trackingUrl?: string;
  labelUrl?: string;
  carrier?: string;
  fulfilledAt?: string;
  timeline: TimelineEvent[];
}

export interface ProductVariant {
  id: string;
  /** Size, e.g. "M" */
  title: string;
  sku: string;
  price: number;
  inventory: number;
  inventoryItemId: string;
}

export interface Product {
  id: string;
  title: string;
  variants: ProductVariant[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  location?: string;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface ShippingRate {
  id: string;
  carrier: string;
  service: string;
  amount: number;
  currency: string;
  estimatedDays?: number;
}

export interface PurchasedLabel {
  labelUrl: string;
  trackingNumber: string;
  trackingUrl?: string;
  carrier: string;
  service?: string;
}

export interface TrackingInfo {
  trackingNumber: string;
  trackingUrl?: string;
  carrier?: string;
}
