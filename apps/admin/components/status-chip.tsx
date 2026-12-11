import type { OrderStatus } from "@/lib/types";

const STYLES: Record<OrderStatus, { className: string; label: string }> = {
  unfulfilled: { className: "bg-amber-100 text-amber-800 ring-amber-200", label: "Unfulfilled" },
  fulfilled: { className: "bg-green-100 text-green-800 ring-green-200", label: "Fulfilled" },
  cancelled: { className: "bg-gray-200 text-gray-700 ring-gray-300", label: "Cancelled" },
  refunded: { className: "bg-red-100 text-red-800 ring-red-200", label: "Refunded" },
};

export function StatusChip({ status }: { status: OrderStatus }) {
  const style = STYLES[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style.className}`}
    >
      {style.label}
    </span>
  );
}
