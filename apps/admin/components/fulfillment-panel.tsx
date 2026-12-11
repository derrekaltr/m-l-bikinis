"use client";

// Drives the order fulfillment flow on the order detail page:
//   Get shipping rates → pick a rate → Buy label → Mark fulfilled.
// Each step calls a server action; "Mark fulfilled" pushes tracking to
// Shopify (or the mock store) and revalidates, so the page re-renders
// server-side with the new status.

import { useState, useTransition } from "react";
import { buyLabelAction, getRatesAction, markFulfilledAction } from "@/app/actions";
import { formatMoney } from "@/lib/format";
import type { Order, PurchasedLabel, ShippingRate } from "@/lib/types";

const PRIMARY_BTN =
  "inline-flex items-center justify-center rounded-md bg-honey px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-honey-dark disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY_BTN =
  "inline-flex items-center justify-center rounded-md border border-line bg-white px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-honey hover:text-honey-dark disabled:cursor-not-allowed disabled:opacity-50";

interface FulfillmentPanelProps {
  order: Pick<Order, "id" | "status" | "trackingNumber" | "trackingUrl" | "labelUrl" | "carrier">;
  /** Label already purchased this session (server-side cache), if any. */
  pendingLabel: PurchasedLabel | null;
}

export function FulfillmentPanel({ order, pendingLabel }: FulfillmentPanelProps) {
  const [rates, setRates] = useState<ShippingRate[] | null>(null);
  const [selectedRateId, setSelectedRateId] = useState<string | null>(null);
  const [label, setLabel] = useState<PurchasedLabel | null>(pendingLabel);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (order.status === "fulfilled") {
    return (
      <section aria-label="Fulfillment" className="rounded-lg border border-green-200 bg-green-50 p-4">
        <h2 className="text-sm font-semibold text-green-900">Fulfilled</h2>
        {order.trackingNumber ? (
          <p className="mt-1 text-sm text-green-900">
            Tracking:{" "}
            {order.trackingUrl ? (
              <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                {order.trackingNumber}
              </a>
            ) : (
              <span className="font-medium">{order.trackingNumber}</span>
            )}
            {order.carrier ? ` · ${order.carrier}` : null}
          </p>
        ) : (
          <p className="mt-1 text-sm text-green-900">Fulfilled without tracking.</p>
        )}
        {order.labelUrl ? (
          <a
            href={order.labelUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-sm font-medium text-green-800 underline underline-offset-2"
          >
            View shipping label
          </a>
        ) : null}
      </section>
    );
  }

  if (order.status === "cancelled" || order.status === "refunded") {
    return (
      <section aria-label="Fulfillment" className="rounded-lg border border-line bg-white p-4">
        <h2 className="text-sm font-semibold">Fulfillment</h2>
        <p className="mt-1 text-sm text-ink-soft">
          This order is {order.status} — no fulfillment actions available.
        </p>
      </section>
    );
  }

  const handleGetRates = () => {
    setError(null);
    startTransition(async () => {
      const result = await getRatesAction(order.id);
      if (result.ok) {
        setRates(result.rates);
        setSelectedRateId(result.rates[0]?.id ?? null);
      } else {
        setError(result.error);
      }
    });
  };

  const handleBuyLabel = () => {
    if (!selectedRateId) return;
    setError(null);
    startTransition(async () => {
      const result = await buyLabelAction(order.id, selectedRateId);
      if (result.ok) {
        setLabel(result.label);
        setRates(null);
      } else {
        setError(result.error);
      }
    });
  };

  const handleMarkFulfilled = () => {
    setError(null);
    startTransition(async () => {
      const result = await markFulfilledAction(order.id);
      if (!result.ok) setError(result.error);
      // On success the revalidated page re-renders with status "fulfilled".
    });
  };

  return (
    <section aria-label="Fulfillment" className="rounded-lg border border-line bg-white p-4">
      <h2 className="text-sm font-semibold">Fulfillment</h2>

      {error ? (
        <p role="alert" className="mt-2 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-inset ring-red-200">
          {error}
        </p>
      ) : null}

      {label ? (
        <div className="mt-3 rounded-md border border-honey/40 bg-honey-soft p-3">
          <p className="text-sm font-semibold text-honey-dark">
            Label purchased — {label.carrier}
            {label.service ? ` ${label.service}` : ""}
          </p>
          <p className="mt-1 text-sm">
            Tracking:{" "}
            {label.trackingUrl ? (
              <a href={label.trackingUrl} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">
                {label.trackingNumber}
              </a>
            ) : (
              <span className="font-medium">{label.trackingNumber}</span>
            )}
          </p>
          <a
            href={label.labelUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block text-sm font-medium text-honey-dark underline underline-offset-2"
          >
            Open label PDF
          </a>
        </div>
      ) : null}

      {!label && rates === null ? (
        <div className="mt-3">
          <button type="button" onClick={handleGetRates} disabled={pending} className={PRIMARY_BTN}>
            {pending ? "Getting rates…" : "Get shipping rates"}
          </button>
        </div>
      ) : null}

      {!label && rates !== null ? (
        <fieldset className="mt-3">
          <legend className="text-xs font-medium uppercase tracking-wide text-ink-soft">Choose a rate</legend>
          <div className="mt-2 space-y-2">
            {rates.map((rate) => (
              <label
                key={rate.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm transition-colors ${
                  selectedRateId === rate.id ? "border-honey bg-honey-soft" : "border-line bg-white hover:border-honey/50"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="shipping-rate"
                    value={rate.id}
                    checked={selectedRateId === rate.id}
                    onChange={() => setSelectedRateId(rate.id)}
                    className="accent-honey"
                  />
                  <span>
                    <span className="font-medium">
                      {rate.carrier} {rate.service}
                    </span>
                    {rate.estimatedDays ? (
                      <span className="ml-1.5 text-ink-soft">
                        · {rate.estimatedDays} day{rate.estimatedDays === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{formatMoney(rate.amount)}</span>
              </label>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={handleBuyLabel} disabled={pending || !selectedRateId} className={PRIMARY_BTN}>
              {pending ? "Buying label…" : "Buy label"}
            </button>
            <button type="button" onClick={() => setRates(null)} disabled={pending} className={SECONDARY_BTN}>
              Cancel
            </button>
          </div>
        </fieldset>
      ) : null}

      <div className="mt-4 border-t border-line pt-3">
        <button type="button" onClick={handleMarkFulfilled} disabled={pending} className={label ? PRIMARY_BTN : SECONDARY_BTN}>
          {pending ? "Working…" : "Mark fulfilled"}
        </button>
        <p className="mt-2 text-xs text-ink-soft">
          {label
            ? "Pushes the tracking number to Shopify and emails the customer their shipping confirmation."
            : "Fulfills without tracking. Buy a label first to include tracking in the customer email."}
        </p>
      </div>
    </section>
  );
}
