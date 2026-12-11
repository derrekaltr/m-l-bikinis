import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { StatusChip } from "@/components/status-chip";
import { listOrders } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

type StatusFilter = "all" | "unfulfilled" | "fulfilled";

const FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unfulfilled", label: "Unfulfilled" },
  { value: "fulfilled", label: "Fulfilled" },
];

interface OrdersPageProps {
  searchParams: Promise<{ status?: string; q?: string }>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams;
  const statusFilter: StatusFilter =
    params.status === "unfulfilled" || params.status === "fulfilled" ? params.status : "all";
  const query = (params.q ?? "").trim().toLowerCase();

  const allOrders = await listOrders();
  const orders = allOrders
    .filter((o) => (statusFilter === "all" ? true : o.status === statusFilter))
    .filter((o) =>
      query
        ? o.name.toLowerCase().includes(query) ||
          o.customerName.toLowerCase().includes(query) ||
          o.email.toLowerCase().includes(query)
        : true,
    );

  const filterHref = (value: StatusFilter) => {
    const sp = new URLSearchParams();
    if (value !== "all") sp.set("status", value);
    if (params.q) sp.set("q", params.q);
    const qs = sp.toString();
    return qs ? `/orders?${qs}` : "/orders";
  };

  return (
    <>
      <PageHeader title="Orders" subtitle={`${orders.length} of ${allOrders.length} orders`} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter orders by status" className="flex rounded-md border border-line bg-white p-0.5">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={filterHref(f.value)}
              aria-current={statusFilter === f.value ? "page" : undefined}
              className={
                statusFilter === f.value
                  ? "rounded bg-honey-soft px-3 py-1.5 text-sm font-semibold text-honey-dark"
                  : "rounded px-3 py-1.5 text-sm font-medium text-ink-soft hover:text-ink"
              }
            >
              {f.label}
            </Link>
          ))}
        </nav>

        <form method="get" action="/orders" className="flex items-center gap-2" role="search">
          {statusFilter !== "all" ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <label htmlFor="order-search" className="sr-only">
            Search orders by customer name or order number
          </label>
          <input
            id="order-search"
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search name or order #…"
            className="w-64 rounded-md border border-line bg-white px-3 py-1.5 text-sm outline-none transition-colors focus:border-honey focus:ring-2 focus:ring-honey/25"
          />
          <button
            type="submit"
            className="rounded-md border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-honey hover:text-honey-dark"
          >
            Search
          </button>
        </form>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title="No orders match"
          detail={query ? `Nothing found for “${params.q}”. Try a different name or order number.` : "Orders from Shopify will appear here as they come in."}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <table className="w-full text-sm">
            <caption className="sr-only">Orders</caption>
            <thead>
              <tr className="border-b border-line bg-cream text-left text-xs font-medium uppercase tracking-wide text-ink-soft">
                <th scope="col" className="px-4 py-2.5">Order</th>
                <th scope="col" className="px-4 py-2.5">Date</th>
                <th scope="col" className="px-4 py-2.5">Customer</th>
                <th scope="col" className="px-4 py-2.5">Items</th>
                <th scope="col" className="px-4 py-2.5 text-right">Total</th>
                <th scope="col" className="px-4 py-2.5">Status</th>
                <th scope="col" className="px-4 py-2.5">Tracking</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line last:border-b-0 hover:bg-cream/60">
                  <td className="px-4 py-2.5">
                    <Link href={`/orders/${encodeURIComponent(order.id)}`} className="font-semibold text-honey-dark hover:underline">
                      {order.name}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-ink-soft">{formatDate(order.createdAt)}</td>
                  <td className="px-4 py-2.5">
                    <span className="block">{order.customerName}</span>
                    <span className="block text-xs text-ink-soft">{order.email}</span>
                  </td>
                  <td className="px-4 py-2.5 text-ink-soft">
                    {order.lineItems.reduce((n, item) => n + item.quantity, 0)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(order.total)}</td>
                  <td className="px-4 py-2.5">
                    <StatusChip status={order.status} />
                  </td>
                  <td className="max-w-40 truncate px-4 py-2.5 text-xs text-ink-soft">
                    {order.trackingNumber ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
