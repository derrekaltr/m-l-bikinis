import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/print-button";
import { getOrder } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

interface PickListProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PickListProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrder(decodeURIComponent(id));
  return { title: order ? `Pick list ${order.name}` : "Pick list" };
}

export default async function PickListPage({ params }: PickListProps) {
  const { id } = await params;
  const orderId = decodeURIComponent(id);
  const order = await getOrder(orderId);
  if (!order) notFound();

  const addr = order.shippingAddress;
  const unitCount = order.lineItems.reduce((n, item) => n + item.quantity, 0);

  return (
    <main className="mx-auto max-w-2xl px-6 py-8 print:max-w-none print:px-0 print:py-0">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href={`/orders/${encodeURIComponent(order.id)}`}
          className="text-sm font-medium text-honey-dark hover:underline"
        >
          ← Back to order {order.name}
        </Link>
        <PrintButton />
      </div>

      <header className="flex items-start justify-between border-b-2 border-ink pb-4">
        <div>
          <p className="text-2xl font-semibold tracking-tight">Melly Girls</p>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">Pick list</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-lg font-semibold">{order.name}</p>
          <p className="text-ink-soft">Placed {formatDateTime(order.createdAt)}</p>
        </div>
      </header>

      <section className="mt-5 grid grid-cols-2 gap-6 text-sm">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Ship to</h2>
          <address className="mt-1.5 not-italic leading-relaxed">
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
          </address>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Summary</h2>
          <p className="mt-1.5 leading-relaxed">
            {order.lineItems.length} line item{order.lineItems.length === 1 ? "" : "s"}
            <br />
            {unitCount} unit{unitCount === 1 ? "" : "s"} to pick
          </p>
        </div>
      </section>

      <table className="mt-6 w-full border-collapse text-sm">
        <caption className="sr-only">Items to pick for order {order.name}</caption>
        <thead>
          <tr className="border-b-2 border-ink text-left text-xs font-semibold uppercase tracking-wide">
            <th scope="col" className="py-2 pr-2 text-center">Picked</th>
            <th scope="col" className="py-2 pr-4">Product</th>
            <th scope="col" className="py-2 pr-4">Size / Color</th>
            <th scope="col" className="py-2 pr-4">SKU</th>
            <th scope="col" className="py-2 text-center">Qty</th>
          </tr>
        </thead>
        <tbody>
          {order.lineItems.map((item) => (
            <tr key={item.id} className="border-b border-line">
              <td className="py-3 pr-2 text-center">
                <span aria-hidden className="inline-block h-5 w-5 rounded border-2 border-ink align-middle" />
              </td>
              <td className="py-3 pr-4 font-medium">{item.title}</td>
              <td className="py-3 pr-4">{item.variantTitle}</td>
              <td className="py-3 pr-4 font-mono text-xs">{item.sku || "—"}</td>
              <td className="py-3 text-center text-base font-semibold tabular-nums">{item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="mt-8 text-xs text-ink-soft">
        <p>Packed by: ______________________ Date: ______________</p>
        <p className="mt-2">Melly Girls Swim — thank you for packing with care.</p>
      </footer>
    </main>
  );
}
