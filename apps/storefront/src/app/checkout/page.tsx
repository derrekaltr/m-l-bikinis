import type { Metadata } from "next";
import { CheckoutDemo } from "@/components/checkout-demo";

export const metadata: Metadata = {
  title: "Checkout (demo)",
  description: "Demo checkout for the Melly Girls storefront in mock mode.",
};

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <CheckoutDemo />
    </div>
  );
}
