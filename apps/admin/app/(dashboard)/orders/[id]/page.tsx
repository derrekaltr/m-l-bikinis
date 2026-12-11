import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FulfillmentPanel } from "@/components/fulfillment-panel";
import { PageHeader } from "@/components/page-header";
import { StatusChip } from "@/components/status-chip";
import { getOrder, getPurchasedLabel } from "@/lib/data";
import { formatDateTime, formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

interface OrderDetailProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: OrderDetailProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrder(decodeURIComponent(id));
  return { title: order ? `Order ${order.name}` : "Order" };
}

export default async function OrderDetailPage({ params }: OrderDetailProps) {
  const { id } = await params;
  const orderId = decodeURIComponent(id);
  const order = await getOrder(orderId);
  if (!order) notFound();

  const pendingLabel =
    order.status === "unfulfilled" ? (getPurchasedLabel(orderId) ?? null) : null;
  const unitCount = order.lineItems.reduce((n, item) => n + item.quantity, 0);
  const addr = order.shippingAddress;

  return (
    <>
      <PageHeader
        title={`Order ${order.name}`}
        subtitle={`Placed ${formatDateTime(order.createdAt)}`}
        actions={
          <>
            <StatusChip status={order.status} />
            <Link
              href={`/orders/${encodeURIComponent(order.id)}/pick-list`}
              target="_blank"
              className="inline-flex items-center justify-center rounded-md border border-line bg-white px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-honey hover:text-honey-dark"
            >
              Print pick list
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* Left: pick list + totals + timeline */}
        <div className="space-y-4">
          <section aria-labelledby="pick-list-heading" className="overflow-hidden rounded-lg border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-2.5">
              <h2 id="pick-list-heading" className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Items to pick
              </h2>
              <span className="text-xs text-ink-soft">
                {unitCount} unit{unitCount === 1 ? "" : "s"}
              </span>
            </div>
            <table className="w-full text-sm">
              <thead className="sr-only">
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">SKU</th>
                  <th scope="col">Quantity</th>
                  <th scope="col">Price</th>
                </tr>
              </thead>
              <tbody>
                {order.lineItems.map((item) => (
                  <tr key={item.id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3">
                      <span className="block font-medium">{item.title}</span>
                      <span className="block text-xs text-ink-soft">{item.variantTitle}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-soft">{item.sku || "—"}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex min-w-9 items-center justify-center rounded-md bg-honey-soft px-2 py-1 text-sm font-semibold text-honey-dark">
                        × {item.quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatMoney(item.unitPrice * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="text-sm">
                <tr className="border-t border-line">
                  <td colSpan={3} className="px-4 py-2 text-right text-ink-soft">Subtotal</td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatMoney(order.subtotal)}</td>
                </tr>
                <tr>
                  <td colSpan={3} className="px-4 py-1 text-right text-ink-soft">Shipping</td>
                  <td className="px-4 py-1 text-right tabular-nums">
                    {order.shippingPaid === 0 ? "Free" : formatMoney(order.shippingPaid)}
                  </td>
                </tr>
                <tr className="font-semibold">
                  <td colSpan={3} className="px-4 py-2 text-right">Total</td>
                  <td className="px-4 pb-3 pt-2 text-right tabular-nums">{formatMoney(order.total)}</td>
                </tr>
              </tfoot>
            </table>
          </section>

          <section aria-labelledby="timeline-heading" className="rounded-lg border border-line bg-white p-4">
            <h2 id="timeline-heading" className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Timeline
            </h2>
            <ol className="mt-3 space-y-3">
              {[...order.timeline]
                .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime())
                .map((event, i) => (
                  <li key={`${event.at}-${i}`} className="flex gap-3 text-sm">
                    <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-honey" />
                    <div>
                      <p>{event.label}</p>
                      <p className="text-xs text-ink-soft">{formatDateTime(event.at)}</p>
                    </div>
                  </li>
                ))}
            </ol>
          </section>
        </div>

        {/* Right: customer, address, fulfillment actions */}
        <div className="space-y-4">
          <section aria-labelledby="customer-heading" className="rounded-lg border border-line bg-white p-4">
            <h2 id="customer-heading" className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Customer
            </h2>
            <p className="mt-2 text-sm font-medium">{order.customerName}</p>
            {order.email ? (
              <a href={`mailto:${order.email}`} className="text-sm text-honey-dark hover:underline">
                {order.email}
              </a>
            ) : null}

            <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-ink-soft">Ship to</h3>
            <address className="mt-1.5 text-sm not-italic leading-relaxed">
              {addr.name}
              <br />
              {addr.line1}
              {addr.line2 ? (
                <>
                  <br />
                  {addr.line2}
                </>
              ) : null}
              <br />
              {addr.city}, {addr.state} {addr.zip}
              <br />
              {addr.country}
              {addr.phone ? (
                <>
                  <br />
                  {addr.phone}
                </>
              ) : null}
            </address>
          </section>

          <FulfillmentPanel
            order={{
              id: order.id,
              status: order.status,
              trackingNumber: order.trackingNumber,
              trackingUrl: order.trackingUrl,
              labelUrl: order.labelUrl,
              carrier: order.carrier,
            }}
            pendingLabel={pendingLabel}
          />
        </div>
      </div>
    </>
  );
}
