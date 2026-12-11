"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export function CartCount() {
  const { count, ready } = useCart();
  const shown = ready ? count : 0;

  return (
    <Link
      href="/cart"
      className="eyebrow relative inline-flex items-center gap-1.5 text-ink transition-colors hover:text-honey-deep"
      aria-label={`Cart, ${shown} ${shown === 1 ? "item" : "items"}`}
    >
      Cart
      <span
        aria-hidden="true"
        className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.625rem] font-medium tabular-nums text-cream"
      >
        {shown}
      </span>
    </Link>
  );
}
