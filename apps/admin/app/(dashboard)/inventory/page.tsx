import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { InventoryAdjuster } from "@/components/inventory-adjuster";
import { PageHeader } from "@/components/page-header";
import { listProducts } from "@/lib/data";
import { formatMoney } from "@/lib/format";

export const metadata: Metadata = { title: "Inventory" };
export const dynamic = "force-dynamic";

const LOW_STOCK_THRESHOLD = 5;

function stockBadge(inventory: number) {
  if (inventory === 0) {
    return (
      <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800 ring-1 ring-inset ring-red-200">
        Out of stock
      </span>
    );
  }
  if (inventory < LOW_STOCK_THRESHOLD) {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
        Low stock
      </span>
    );
  }
  return null;
}

export default async function InventoryPage() {
  const products = await listProducts();
  const totalUnits = products.flatMap((p) => p.variants).reduce((sum, v) => sum + v.inventory, 0);
  const lowCount = products.flatMap((p) => p.variants).filter((v) => v.inventory < LOW_STOCK_THRESHOLD).length;

  return (
    <>
      <PageHeader
        title="Inventory"
        subtitle={`${totalUnits.toLocaleString("en-US")} units across ${products.length} products · ${lowCount} variant${lowCount === 1 ? "" : "s"} low or out of stock`}
      />

      {products.length === 0 ? (
        <EmptyState title="No products yet" detail="Products from Shopify will appear here with per-variant stock levels." />
      ) : (
        <div className="space-y-4">
          {products.map((product) => {
            const productUnits = product.variants.reduce((sum, v) => sum + v.inventory, 0);
            return (
              <section key={product.id} aria-label={product.title} className="overflow-hidden rounded-lg border border-line bg-white">
                <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-2.5">
                  <h2 className="text-sm font-semibold">{product.title}</h2>
                  <span className="text-xs text-ink-soft">{productUnits} units</span>
                </div>
                <table className="w-full text-sm">
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">Size</th>
                      <th scope="col">SKU</th>
                      <th scope="col">Price</th>
                      <th scope="col">Stock</th>
                      <th scope="col">Adjust</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.variants.map((variant) => {
                      const low = variant.inventory < LOW_STOCK_THRESHOLD;
                      return (
                        <tr
                          key={variant.id}
                          className={`border-b border-line last:border-b-0 ${low ? "bg-amber-50/60" : ""}`}
                        >
                          <td className="w-20 px-4 py-2 font-medium">{variant.title}</td>
                          <td className="px-4 py-2 font-mono text-xs text-ink-soft">{variant.sku || "—"}</td>
                          <td className="px-4 py-2 tabular-nums text-ink-soft">{formatMoney(variant.price)}</td>
                          <td className="px-4 py-2">
                            <span className={`tabular-nums font-semibold ${variant.inventory === 0 ? "text-red-700" : low ? "text-amber-700" : ""}`}>
                              {variant.inventory}
                            </span>
                            <span className="ml-2">{stockBadge(variant.inventory)}</span>
                          </td>
                          <td className="w-32 px-4 py-2">
                            <InventoryAdjuster
                              inventoryItemId={variant.inventoryItemId}
                              variantLabel={`${product.title} ${variant.title}`}
                              inventory={variant.inventory}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
