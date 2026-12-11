import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { getConnectionStatus } from "@/lib/data";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

function StatusDot({ connected }: { connected: boolean }) {
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium">
      <span
        aria-hidden
        className={`inline-block h-2.5 w-2.5 rounded-full ${connected ? "bg-green-500" : "bg-gray-300"}`}
      />
      {connected ? <span className="text-green-700">Connected</span> : <span className="text-ink-soft">Not connected</span>}
    </span>
  );
}

const ENV_VARS = [
  {
    name: "SHOPIFY_STORE_DOMAIN",
    description: "Your *.myshopify.com domain, e.g. mel-swim.myshopify.com.",
  },
  {
    name: "SHOPIFY_ADMIN_ACCESS_TOKEN",
    description:
      "Admin API access token from a custom app (Shopify admin → Settings → Apps and sales channels → Develop apps). Scopes: read_orders, write_orders, write_fulfillments, read_products, read_inventory, write_inventory, read_customers.",
  },
  {
    name: "SHIPPO_API_KEY",
    description: "Shippo API token (shippo_live_… or shippo_test_…) for shipping rates and label purchase.",
  },
  {
    name: "ADMIN_PASSWORD",
    description: 'Password for this admin panel. Defaults to "mel-admin" when unset — always set it in production.',
  },
] as const;

export default function SettingsPage() {
  const status = getConnectionStatus();

  return (
    <>
      <PageHeader title="Settings" subtitle="Connections and configuration." />

      {status.mock ? (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <h2 className="text-sm font-semibold text-amber-900">Running in demo mode</h2>
          <p className="mt-1 text-sm text-amber-900">
            Shopify credentials are not set, so this panel is serving seeded demo data. All workflows
            (rates, labels, fulfillment, inventory adjustments) work against an in-memory store and reset when
            the server restarts. Add the environment variables below and restart to go live.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <section aria-label="Shopify connection" className="rounded-lg border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Shopify</h2>
            <StatusDot connected={status.shopify} />
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            System of record for orders, products, inventory, and customers. Fulfillments created here push
            tracking back to Shopify, which emails the customer.
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            Requires <code className="rounded bg-cream px-1 py-0.5">SHOPIFY_STORE_DOMAIN</code> and{" "}
            <code className="rounded bg-cream px-1 py-0.5">SHOPIFY_ADMIN_ACCESS_TOKEN</code> · Admin GraphQL API
            2025-01.
          </p>
        </section>

        <section aria-label="Shippo connection" className="rounded-lg border border-line bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Shippo</h2>
            <StatusDot connected={status.shippo} />
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            Shipping rates and label purchase. Without a key, the fulfillment flow uses demo rates
            (USPS Ground Advantage $5.45 / Priority Mail $8.90) and fake tracking numbers.
          </p>
          <p className="mt-2 text-xs text-ink-soft">
            Requires <code className="rounded bg-cream px-1 py-0.5">SHIPPO_API_KEY</code>.
          </p>
        </section>
      </div>

      <section aria-labelledby="env-heading" className="mt-6">
        <h2 id="env-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-soft">
          Environment variables
        </h2>
        <div className="overflow-hidden rounded-lg border border-line bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-cream text-left text-xs font-medium uppercase tracking-wide text-ink-soft">
                <th scope="col" className="px-4 py-2.5">Variable</th>
                <th scope="col" className="px-4 py-2.5">Purpose</th>
              </tr>
            </thead>
            <tbody>
              {ENV_VARS.map((v) => (
                <tr key={v.name} className="border-b border-line align-top last:border-b-0">
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-semibold">{v.name}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{v.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-soft">
          Copy <code className="rounded bg-white px-1 py-0.5 ring-1 ring-line">apps/admin/.env.example</code> to{" "}
          <code className="rounded bg-white px-1 py-0.5 ring-1 ring-line">apps/admin/.env.local</code>, fill in
          values, and restart the server.
        </p>
      </section>
    </>
  );
}
