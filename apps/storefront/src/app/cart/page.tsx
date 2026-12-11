import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = {
  title: "Cart",
  description: "Your Melly Girls cart.",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
      <h1 className="mb-10 font-display text-5xl text-ink">Cart</h1>
      <CartView />
    </div>
  );
}
