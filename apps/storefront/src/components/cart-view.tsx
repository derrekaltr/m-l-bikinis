"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/types";

export function CartView() {
  const { lines, subtotal, ready, updateQuantity, removeLine } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setCheckingOut(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((line) => ({
            merchandiseId: line.merchandiseId,
            quantity: line.quantity,
          })),
        }),
      });
      if (!response.ok) throw new Error("checkout failed");
      const data = (await response.json()) as { url: string };
      window.location.assign(data.url);
    } catch {
      setError("We couldn't start checkout. Please try again.");
      setCheckingOut(false);
    }
  }

  if (!ready) {
    return (
      <p className="py-20 text-center text-sm text-ink-soft" role="status">
        Opening your cart…
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-display text-4xl text-ink">Your cart is empty</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-ink-soft">
          Nothing in honey yet. The Première drop is live — six pieces, sizes
          XS to XL.
        </p>
        <Link
          href="/shop"
          className="eyebrow mt-8 inline-block bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
        >
          Shop the drop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
      <ul className="rule divide-y divide-ink/10">
        {lines.map((line) => (
          <li key={line.merchandiseId} className="flex gap-5 py-6">
            <Link
              href={`/products/${line.productHandle}`}
              className="block h-28 w-22 shrink-0 overflow-hidden"
              aria-hidden="true"
              tabIndex={-1}
            >
              <div
                className="h-full w-full"
                style={{ background: line.gradient || "#E8DCC8" }}
              />
            </Link>
            <div className="flex flex-1 flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/products/${line.productHandle}`}
                    className="font-display text-xl text-ink hover:text-honey-deep"
                  >
                    {line.productTitle}
                  </Link>
                  <p className="eyebrow mt-1 text-ink-soft">
                    {line.colorway} &middot; {line.size}
                  </p>
                </div>
                <p className="text-sm text-ink">{formatMoney(line.price)}</p>
              </div>
              <div className="flex items-center justify-between">
                <div
                  className="flex items-center border border-ink/25"
                  role="group"
                  aria-label={`Quantity for ${line.productTitle}, ${line.colorway}, size ${line.size}`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(line.merchandiseId, line.quantity - 1)
                    }
                    aria-label="Decrease quantity"
                    className="px-3 py-1.5 text-ink transition-colors hover:bg-ink hover:text-cream"
                  >
                    −
                  </button>
                  <span
                    className="min-w-8 text-center text-sm tabular-nums"
                    aria-live="polite"
                  >
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(line.merchandiseId, line.quantity + 1)
                    }
                    aria-label="Increase quantity"
                    className="px-3 py-1.5 text-ink transition-colors hover:bg-ink hover:text-cream"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(line.merchandiseId)}
                  className="eyebrow text-ink-soft underline-offset-4 transition-colors hover:text-honey-deep hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="rule h-fit pt-6 lg:sticky lg:top-28">
        <h2 className="eyebrow text-ink">Order summary</h2>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="text-ink">
              {formatMoney({ amount: subtotal.toFixed(2), currencyCode: "USD" })}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Shipping</dt>
            <dd className="text-ink-soft">
              {subtotal >= 100 ? "Complimentary" : "Calculated at checkout"}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={handleCheckout}
          disabled={checkingOut}
          className="eyebrow mt-7 w-full bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep disabled:opacity-60"
        >
          {checkingOut ? "Starting checkout…" : "Checkout"}
        </button>
        {error && (
          <p className="mt-3 text-sm text-honey-deep" role="alert">
            {error}
          </p>
        )}
        <p className="mt-4 text-xs leading-relaxed text-ink-soft">
          Complimentary US shipping over $100. Unworn pieces with liners intact
          can be returned within 21 days.
        </p>
      </aside>
    </div>
  );
}
