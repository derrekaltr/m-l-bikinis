// Seeds the Melly Girls launch catalog into Shopify and verifies Storefront API
// visibility. Reads credentials from apps/admin/.env.local (client
// credentials) and apps/storefront/.env.local (storefront token).
// Usage: node scripts/seed-shopify.mjs
import { readFileSync } from "node:fs";

const ADMIN_API = "2025-01";

function parseEnv(path) {
  const out = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

const adminEnv = parseEnv("apps/admin/.env.local");
const sfEnv = parseEnv("apps/storefront/.env.local");
const DOMAIN = adminEnv.SHOPIFY_STORE_DOMAIN;

async function mintToken() {
  const res = await fetch(`https://${DOMAIN}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: adminEnv.SHOPIFY_CLIENT_ID,
      client_secret: adminEnv.SHOPIFY_CLIENT_SECRET,
    }),
  });
  if (!res.ok) throw new Error(`token mint failed: ${res.status}`);
  return (await res.json()).access_token;
}

let TOKEN;
async function admin(query, variables) {
  const res = await fetch(`https://${DOMAIN}/admin/api/${ADMIN_API}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": TOKEN },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors?.length) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

const SIZES = ["XS", "S", "M", "L", "XL"];

const PRODUCTS = [
  { handle: "the-sofia-set", title: "The Sofia Set", price: 84, colorways: ["Honey", "Cacao"], tags: ["set", "featured"], soldOut: ["Cacao/XS"],
    description: "Our signature two-piece: a fixed triangle top with hand-finished seams and a tie-side brief that sits exactly where you knot it. Cut from double-lined, crinkle-free matte lycra that holds its shape in and out of the water. The set that started Melly Girls — drafted eleven times before we let it leave the studio." },
  { handle: "the-luna-top", title: "The Luna Top", price: 64, colorways: ["Shell", "Honey"], tags: ["top"], soldOut: [],
    description: "A balconette-inspired swim top with a soft underwire channel and wide-set straps, built for women who want real structure at the beach. The band is cut on the cross-grain so it anchors without digging. Pairs with any Melly Girls bottom — we drafted it to mix." },
  { handle: "the-amelie-set", title: "The Amélie Set", price: 88, colorways: ["Terracotta", "Sand"], tags: ["set", "featured"], soldOut: ["Sand/XL"],
    description: "A square-neck longline top with a high-rise, leg-lengthening bottom. The Amélie is our most architectural set — clean lines, hidden shelf support, and a rise that hits at the narrowest point of the waist on every size, because we grade the rise, not just the width." },
  { handle: "the-dourada-one-piece", title: "The Dourada One-Piece", price: 88, colorways: ["Honey", "Espresso"], tags: ["one-piece", "featured"], soldOut: [],
    description: "Dourada — 'golden' in Portuguese. A plunge-front one-piece with an open back and a low scooped leg, lined throughout in our signature brushed interior. The front panel is cut in one continuous piece so there is no center seam to pucker or print through." },
  { handle: "the-capri-set", title: "The Capri Set", price: 78, colorways: ["Sand", "Olive"], tags: ["set"], soldOut: [],
    description: "A bandeau with a removable halter cord and a low-rise, nineties-line bottom. The Capri is the set you forget you are wearing — silicone-backed elastic keeps the bandeau honest through actual swimming, not just posing near water." },
  { handle: "the-ines-set", title: "The Inès Set", price: 82, colorways: ["Cacao", "Shell"], tags: ["set"], soldOut: [],
    description: "A ruched underwire top with a fuller-coverage, high-waisted bottom. The Inès is our love letter to classic Riviera swim — gathered cups that flatter every shape, gold-tone hardware we cast ourselves, and a waistband that smooths without squeezing." },
];

const PRODUCT_SET = `
mutation productSet($input: ProductSetInput!) {
  productSet(synchronous: true, input: $input) {
    product { id handle variants(first: 1) { nodes { id } } }
    userErrors { field message }
  }
}`;

async function main() {
  TOKEN = await mintToken();

  const loc = await admin(`{ locations(first: 1) { nodes { id name } } }`);
  const locationId = loc.locations.nodes[0].id;
  console.log("location:", loc.locations.nodes[0].name);

  const created = [];
  for (const p of PRODUCTS) {
    const existing = await admin(
      `query($q: String!) { products(first: 1, query: $q) { nodes { id handle } } }`,
      { q: `handle:${p.handle}` },
    );
    const existingId = existing.products.nodes.find((n) => n.handle === p.handle)?.id;
    const variants = [];
    for (const colorway of p.colorways) {
      for (const size of SIZES) {
        const sold = p.soldOut.includes(`${colorway}/${size}`);
        variants.push({
          optionValues: [
            { optionName: "Colorway", name: colorway },
            { optionName: "Size", name: size },
          ],
          price: p.price.toFixed(2),
          inventoryQuantities: [{ locationId, name: "available", quantity: sold ? 0 : 12 }],
          inventoryPolicy: "DENY",
          inventoryItem: { tracked: true },
        });
      }
    }
    const input = {
      ...(existingId ? { id: existingId } : {}),
      handle: p.handle,
      title: p.title,
      descriptionHtml: `<p>${p.description}</p>`,
      status: "ACTIVE",
      tags: p.tags,
      vendor: "Melly Girls",
      productType: p.tags.includes("one-piece") ? "One-Piece" : p.tags.includes("top") ? "Top" : "Bikini Set",
      productOptions: [
        { name: "Colorway", values: p.colorways.map((c) => ({ name: c })) },
        { name: "Size", values: SIZES.map((s) => ({ name: s })) },
      ],
      variants,
    };
    const data = await admin(PRODUCT_SET, { input });
    const errs = data.productSet.userErrors;
    if (errs.length) {
      console.log(`✗ ${p.handle}:`, JSON.stringify(errs));
    } else {
      console.log(`✓ ${p.handle} (${variants.length} variants)`);
      created.push(data.productSet.product.id);
    }
  }

  // Publish to every available publication (Online Store + headless app channel).
  try {
    const pubs = await admin(`{ publications(first: 20) { nodes { id name } } }`);
    const pubNodes = [...pubs.publications.nodes];
    // The headless app's own sales channel may not appear in the general
    // publications list — fetch it via the current app installation.
    try {
      const own = await admin(`{ currentAppInstallation { publication { id } } }`);
      const ownPub = own.currentAppInstallation?.publication;
      if (ownPub && !pubNodes.some((n) => n.id === ownPub.id)) {
        pubNodes.push({ id: ownPub.id, name: "mel-headless (app channel)" });
      }
    } catch (e) {
      console.log("currentAppInstallation lookup failed:", String(e).slice(0, 160));
    }
    const pubInputs = pubNodes.map((n) => ({ publicationId: n.id }));
    console.log("publications:", pubNodes.map((n) => n.name).join(", "));
    for (const id of created) {
      const r = await admin(
        `mutation pub($id: ID!, $input: [PublicationInput!]!) {
           publishablePublish(id: $id, input: $input) { userErrors { field message } } }`,
        { id, input: pubInputs },
      );
      const errs = r.publishablePublish.userErrors;
      if (errs.length) console.log("publish errors:", JSON.stringify(errs));
    }
    console.log("published", created.length, "products to", pubInputs.length, "channels");
  } catch (e) {
    console.log("publication step skipped:", String(e).slice(0, 200));
  }

  // Verify through the Storefront API with the storefront token.
  const sfRes = await fetch(`https://${DOMAIN}/api/${ADMIN_API}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": sfEnv.SHOPIFY_STOREFRONT_ACCESS_TOKEN,
    },
    body: JSON.stringify({
      query: `{ products(first: 10) { nodes { handle variants(first: 1) { nodes { price { amount } } } } } }`,
    }),
  });
  const sfJson = await sfRes.json();
  const nodes = sfJson.data?.products?.nodes ?? [];
  console.log("storefront API sees", nodes.length, "products:", nodes.map((n) => n.handle).join(", "));
}

main().catch((e) => {
  console.error("FAILED:", e.message ?? e);
  process.exit(1);
});
