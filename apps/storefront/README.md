# Melly Girls — headless storefront

Next.js 15 (App Router) + TypeScript + Tailwind CSS 4 storefront for Melly Girls,
a US bikini/swimwear brand. Lives in the `apps/storefront` npm workspace.

## Run

```bash
# from the repo root
npm install
npm run dev:storefront   # http://localhost:3000
npm run build            # production build (zero TS errors required)
```

## Shopify vs. mock mode

`src/lib/shopify.ts` is the single data layer. It talks to the Shopify
Storefront API (GraphQL, version `2025-01`) when both env vars are set:

```bash
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=...
```

See `.env.example`. When either is missing, the same functions transparently
serve the seeded six-product catalog from `src/lib/mock-data.ts` with
identical types; product imagery renders as warm CSS gradient blocks.

Checkout: with Shopify configured, `POST /api/checkout` runs `cartCreate`
and the client redirects to the returned `checkoutUrl`. In mock mode the
same endpoint returns `/checkout`, a demo order-summary page. The cart
itself lives client-side in `localStorage` (`mel-cart`) via
`src/lib/cart-context.tsx`.

## Pages

- `/` — hero, featured drop, fit promise, editorial band
- `/shop` — grid with colorway filter (`?colorway=Honey`)
- `/products/[handle]` — gallery, colorway swatches, size picker, fit notes + size guide
- `/cart`, `/checkout` (mock-mode demo), `/about`
- `POST /api/subscribe` — newsletter stub, `POST /api/checkout` — cart creation
