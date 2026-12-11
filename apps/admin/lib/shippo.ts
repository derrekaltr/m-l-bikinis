// Shippo API client — creates shipments from an order's shipping address,
// fetches rates, and purchases labels (returns label URL + tracking number).

import type { Address, PurchasedLabel, ShippingRate } from "./types";

const SHIPPO_BASE_URL = "https://api.goshippo.com";

export function getShippoConfig(): { key: string } | null {
  const key = process.env.SHIPPO_API_KEY;
  return key ? { key } : null;
}

export function isShippoConfigured(): boolean {
  return getShippoConfig() !== null;
}

// Ship-from: Melly Girls's warehouse / studio. Update when the fulfillment location moves.
const SHIP_FROM = {
  name: "Melly Girls Swim — Fulfillment",
  street1: "214 NW 25th St",
  city: "Miami",
  state: "FL",
  zip: "33127",
  country: "US",
};

// Default parcel: poly mailer with one swim set.
const DEFAULT_PARCEL = {
  length: "12",
  width: "10",
  height: "2",
  distance_unit: "in",
  weight: "14",
  mass_unit: "oz",
};

async function shippoFetch<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const config = getShippoConfig();
  if (!config) throw new Error("Shippo is not configured (set SHIPPO_API_KEY)");
  const res = await fetch(`${SHIPPO_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `ShippoToken ${config.key}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Shippo API HTTP ${res.status}: ${await res.text()}`);
  }
  return (await res.json()) as T;
}

interface ShippoRate {
  object_id: string;
  provider: string;
  servicelevel: { name: string | null };
  amount: string;
  currency: string;
  estimated_days: number | null;
}

interface ShippoShipment {
  object_id: string;
  rates: ShippoRate[];
  messages?: { text?: string }[];
}

/** Creates a shipment for the order's address and returns purchasable rates. */
export async function shippoGetRates(addressTo: Address): Promise<ShippingRate[]> {
  const shipment = await shippoFetch<ShippoShipment>("/shipments/", {
    address_from: SHIP_FROM,
    address_to: {
      name: addressTo.name,
      street1: addressTo.line1,
      street2: addressTo.line2,
      city: addressTo.city,
      state: addressTo.state,
      zip: addressTo.zip,
      country: addressTo.country,
      phone: addressTo.phone,
    },
    parcels: [DEFAULT_PARCEL],
    async: false,
  });
  if (shipment.rates.length === 0) {
    const detail = shipment.messages?.map((m) => m.text).filter(Boolean).join("; ");
    throw new Error(`Shippo returned no rates${detail ? `: ${detail}` : ""}`);
  }
  return shipment.rates
    .map((r) => ({
      id: r.object_id,
      carrier: r.provider,
      service: r.servicelevel.name ?? "Standard",
      amount: Number.parseFloat(r.amount),
      currency: r.currency,
      estimatedDays: r.estimated_days ?? undefined,
    }))
    .sort((a, b) => a.amount - b.amount);
}

interface ShippoTransaction {
  status: string;
  label_url: string | null;
  tracking_number: string | null;
  tracking_url_provider: string | null;
  rate: { provider?: string; servicelevel_name?: string } | string;
  messages?: { text?: string }[];
}

/** Purchases a label for a previously quoted rate. */
export async function shippoPurchaseLabel(rateId: string): Promise<PurchasedLabel> {
  const tx = await shippoFetch<ShippoTransaction>("/transactions/", {
    rate: rateId,
    label_file_type: "PDF_4x6",
    async: false,
  });
  if (tx.status !== "SUCCESS" || !tx.label_url || !tx.tracking_number) {
    const detail = tx.messages?.map((m) => m.text).filter(Boolean).join("; ");
    throw new Error(`Shippo label purchase failed${detail ? `: ${detail}` : ` (status ${tx.status})`}`);
  }
  const rate = typeof tx.rate === "object" ? tx.rate : undefined;
  return {
    labelUrl: tx.label_url,
    trackingNumber: tx.tracking_number,
    trackingUrl: tx.tracking_url_provider ?? undefined,
    carrier: rate?.provider ?? "USPS",
    service: rate?.servicelevel_name,
  };
}
