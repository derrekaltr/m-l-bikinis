import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { KpiCard } from "@/components/kpi-card";
import { PageHeader } from "@/components/page-header";
import { StatusChip } from "@/components/status-chip";
import { listOrders, listProducts } from "@/lib/data";
import { formatMoney, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

export default async function DashboardPage() {
  const [orders, products] = await Promise.all([listOrders(), listProducts()]);

  const openOrders = orders.filter((o) => o.status === "unfulfilled");
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const revenue30d = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "refunded")
    .filter((o) => new Date(o.createdAt).getTime() >= thirtyDaysAgo)
    .reduce((sum, o) => sum + o.total, 0);

  const allVariants = products.flatMap((p) => p.variants);
  const unitsInStock = allVariants.reduce((sum, v) => sum + v.inventory, 0);
  const lowStockCount = allVariants.filter((v) => v.inventory < LOW_STOCK_THRESHOLD).length;

  const newestUnfulfilled = openOrders.slice(0, 6);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Today at Melly Girls — orders, revenue, and stock at a glance."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="Open orders" value={String(openOrders.length)} hint="Awaiting fulfillment" href="/orders?status=unfulfilled" />
        <KpiCard label="Revenue · 30 days" value={formatMoney(revenue30d)} hint="Excludes cancelled & refunded" />
        <KpiCard label="Units in stock" value={unitsInStock.toLocaleString("en-US")} hint={`${allVariants.length} variants`} href="/inventory" />
        <KpiCard
          label="Low-stock alerts"
          value={String(lowStockCount)}
          hint={`Variants under ${LOW_STOCK_THRESHOLD} units`}
          href="/inventory"
          alert={lowStockCount > 0}
        />
      </div>

      <section className="mt-8" aria-labelledby="newest-unfulfilled">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="newest-unfulfilled" className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
            Newest unfulfilled orders
          </h2>
          <Link href="/orders?status=unfulfilled" className="text-sm font-medium text-honey-dark hover:underline">
            View all →
          </Link>
        </div>

        {newestUnfulfilled.length === 0 ? (
          <EmptyState title="All caught up" detail="No unfulfilled orders right now. New Shopify orders will appear here." />
        ) : (
          <div className="overflow-hidden rounded-lg border border-line bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-cream text-left text-xs font-medium uppercase tracking-wide text-ink-soft">
                  <th scope="col" className="px-4 py-2.5">Order</th>
                  <th scope="col" className="px-4 py-2.5">Placed</th>
                  <th scope="col" className="px-4 py-2.5">Customer</th>
                  <th scope="col" className="px-4 py-2.5">Items</th>
                  <th scope="col" className="px-4 py-2.5 text-right">Total</th>
                  <th scope="col" className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {newestUnfulfilled.map((order) => (
                  <tr key={order.id} className="border-b border-line last:border-b-0 hover:bg-cream/60">
                    <td className="px-4 py-2.5">
                      <Link href={`/orders/${encodeURIComponent(order.id)}`} className="font-semibold text-honey-dark hover:underline">
                        {order.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 text-ink-soft">{timeAgo(order.createdAt)}</td>
                    <td className="px-4 py-2.5">{order.customerName}</td>
                    <td className="px-4 py-2.5 text-ink-soft">
                      {order.lineItems.reduce((n, item) => n + item.quantity, 0)}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">{formatMoney(order.total)}</td>
                    <td className="px-4 py-2.5">
                      <StatusChip status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
