"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/types";

export function CheckoutDemo() {
  const { lines, subtotal, ready, clear } = useCart();
  const [placed, setPlaced] = useState(false);

  if (placed) {
    return (
      <div className="py-16 text-center">
        <p className="eyebrow mb-3 text-honey-deep">Demo order placed</p>
        <h1 className="font-display text-4xl text-ink">
          Obrigada — see you in the water
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          This was a simulated order: nothing was charged and nothing ships.
          Connect a Shopify store to make this real.
        </p>
        <Link
          href="/shop"
          className="eyebrow mt-8 inline-block bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
        >
          Back to the shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="eyebrow mb-2 text-honey-deep">Checkout</p>
      <h1 className="font-display text-4xl text-ink sm:text-5xl">
        This is a demo checkout
      </h1>
      <div className="mt-6 border border-honey/50 bg-shell p-5 text-sm leading-relaxed text-ink-soft">
        <p>
          The storefront is running in <strong>mock mode</strong> — no Shopify
          credentials are configured, so there is no payment step. With{" "}
          <code className="text-xs">SHOPIFY_STORE_DOMAIN</code> and{" "}
          <code className="text-xs">SHOPIFY_STOREFRONT_ACCESS_TOKEN</code> set,
          this button would create a cart via the Storefront API&rsquo;s{" "}
          <code className="text-xs">cartCreate</code> mutation and redirect you
          to Shopify&rsquo;s hosted checkout.
        </p>
      </div>

      {!ready ? (
        <p className="mt-10 text-sm text-ink-soft" role="status">
          Loading your order…
        </p>
      ) : lines.length === 0 ? (
        <div className="mt-10">
          <p className="text-sm text-ink-soft">Your cart is empty.</p>
          <Link
            href="/shop"
            className="eyebrow mt-6 inline-block bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
          >
            Shop the drop
          </Link>
        </div>
      ) : (
        <div className="mt-10">
          <h2 className="eyebrow text-ink">Order summary</h2>
          <ul className="rule mt-4 divide-y divide-ink/10">
            {lines.map((line) => (
              <li
                key={line.merchandiseId}
                className="flex items-center gap-4 py-4"
              >
                <span
                  aria-hidden="true"
                  className="block h-14 w-11 shrink-0"
                  style={{ background: line.gradient || "#E8DCC8" }}
                />
                <div className="flex-1">
                  <p className="font-display text-lg text-ink">
                    {line.productTitle}
                  </p>
                  <p className="eyebrow mt-0.5 text-ink-soft">
                    {line.colorway} &middot; {line.size} &middot; qty{" "}
                    {line.quantity}
                  </p>
                </div>
                <p className="text-sm text-ink">
                  {formatMoney({
                    amount: (
                      Number.parseFloat(line.price.amount) * line.quantity
                    ).toFixed(2),
                    currencyCode: line.price.currencyCode,
                  })}
                </p>
              </li>
            ))}
          </ul>
          <div className="rule mt-2 flex justify-between pt-4 text-sm">
            <p className="text-ink-soft">Subtotal</p>
            <p className="text-ink">
              {formatMoney({
                amount: subtotal.toFixed(2),
                currencyCode: "USD",
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              clear();
              setPlaced(true);
            }}
            className="eyebrow mt-8 w-full bg-ink px-8 py-4 text-cream transition-colors hover:bg-honey-deep"
          >
            Place demo order
          </button>
        </div>
      )}
    </>
  );
}
