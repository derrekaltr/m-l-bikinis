import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { listCustomers } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Customers" };
export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const customers = await listCustomers();
  const sorted = [...customers].sort((a, b) => b.totalSpent - a.totalSpent);

  return (
    <>
      <PageHeader title="Customers" subtitle={`${customers.length} customers`} />

      {sorted.length === 0 ? (
        <EmptyState title="No customers yet" detail="Customers sync from Shopify as orders come in." />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <table className="w-full text-sm">
            <caption className="sr-only">Customers</caption>
            <thead>
              <tr className="border-b border-line bg-cream text-left text-xs font-medium uppercase tracking-wide text-ink-soft">
                <th scope="col" className="px-4 py-2.5">Name</th>
                <th scope="col" className="px-4 py-2.5">Email</th>
                <th scope="col" className="px-4 py-2.5">Location</th>
                <th scope="col" className="px-4 py-2.5">Since</th>
                <th scope="col" className="px-4 py-2.5 text-right">Orders</th>
                <th scope="col" className="px-4 py-2.5 text-right">Total spent</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((customer) => (
                <tr key={customer.id} className="border-b border-line last:border-b-0 hover:bg-cream/60">
                  <td className="px-4 py-2.5 font-medium">{customer.name}</td>
                  <td className="px-4 py-2.5">
                    {customer.email ? (
                      <a href={`mailto:${customer.email}`} className="text-honey-dark hover:underline">
                        {customer.email}
                      </a>
                    ) : (
                      <span className="text-ink-soft">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-ink-soft">{customer.location ?? "—"}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{formatDate(customer.createdAt)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{customer.ordersCount}</td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums">{formatMoney(customer.totalSpent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
