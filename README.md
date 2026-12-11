# Melly Girls — Swimwear Brand

Melly Girls (from *mel*, "honey" in Portuguese) is a US-market bikini brand inspired by the playbook of [Nava Beachwear](https://navabeachwear.com/): influencer-led growth, precise-fit positioning, drop-style collections.

## Architecture

Shopify is the system of record (products, inventory, checkout, payments, US sales tax). This repo holds the two custom apps on top of it:

| App | Path | Port | Purpose |
|---|---|---|---|
| Storefront | `apps/storefront` | 3000 | Headless Next.js storefront via the Shopify **Storefront API**; cart hands off to Shopify checkout |
| Admin panel | `apps/admin` | 3001 | Operations dashboard via the Shopify **Admin API**: order queue, pick lists, fulfillment, Shippo shipping labels, tracking sync, inventory, customers |

Both apps run in **mock mode** out of the box (no credentials needed) with seeded Melly Girls demo products and orders, so you can develop and demo before the Shopify store exists.

## Getting started

```bash
npm install
npm run dev:storefront   # http://localhost:3000
npm run dev:admin        # http://localhost:3001
```

## Connecting the real Shopify store

1. Create a Shopify store (start with a [development store](https://shopify.dev/docs/api/development-stores) or the $1/mo trial).
2. In Shopify admin → **Settings → Apps and sales channels → Develop apps**, create a custom app:
   - Enable **Storefront API** scopes (products, checkout) → copy the Storefront access token.
   - Enable **Admin API** scopes: `read_orders, write_orders, read_fulfillments, write_fulfillments, read_products, write_products, read_customers, read_inventory, write_inventory` → copy the Admin access token.
3. Copy `apps/storefront/.env.example` → `.env.local` and `apps/admin/.env.example` → `.env.local`, fill in tokens. Mock mode turns off automatically when credentials are present.
4. For shipping labels, create a [Shippo](https://goshippo.com/) account and set `SHIPPO_API_KEY` in the admin app (test key `shippo_test_...` works for development).

## Docs

- `docs/brand-playbook.md` — Nava Beachwear teardown and the Melly Girls brand strategy
- `docs/product-spec.md` — v1 product line, fabrics, sizing, tech-pack template
- `docs/manufacturers.md` — vetted manufacturer shortlist (MOQs, samples, lead times)
