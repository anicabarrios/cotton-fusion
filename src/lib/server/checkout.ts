import "server-only";
import { CURRENCY, getMethod } from "@/lib/catalog";
import type { Order, CheckoutProviderId } from "./orders";
import { getStripe } from "./stripe";
import { SHOPIFY_VARIANTS } from "./shopify-variants";

export const SHIPPING = {
  freeOver: 15000,
  standard: { label: "Standard (5–7 business days)", amount: 895 },
  express: { label: "Express (2–3 business days)", amount: 2495 },
};

export function activeProvider(): CheckoutProviderId {
  const p = (process.env.CHECKOUT_PROVIDER ?? "demo").toLowerCase();
  return p === "stripe" || p === "shopify" ? p : "demo";
}

export interface CheckoutContext {
  order: Order;
  origin: string;
}

export async function createCheckout(provider: CheckoutProviderId, ctx: CheckoutContext): Promise<{ url: string; externalId?: string }> {
  switch (provider) {
    case "stripe":
      return stripeCheckout(ctx);
    case "shopify":
      return shopifyCheckout(ctx);
    default:
      return { url: `${ctx.origin}/checkout/success?order=${ctx.order.id}` };
  }
}

// ---------------------------------------------------------------------------
// Stripe Checkout (hosted page: card, Apple Pay, Google Pay, Link)
// ---------------------------------------------------------------------------

async function stripeCheckout({ order, origin }: CheckoutContext) {
  const stripe = getStripe();
  const lineItems = order.items.flatMap((item, i) => {
    const merchandise = item.quote.total - item.quote.setupFees;
    const firstImage = item.config.placements.find((p) => p.artwork && !/\.pdf$/i.test(p.artwork.url))?.artwork?.url;
    const lines = [
      {
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: merchandise,
          product_data: {
            name: `${item.title} (${item.quote.quantity} ${item.config.productId === "fabric" ? "yd" : "pcs"})`,
            description: item.details.slice(0, 500),
            images: firstImage ? [new URL(firstImage, origin).toString()] : undefined,
            metadata: { order_id: order.id, item: String(i) },
          },
        },
      },
    ];
    if (item.quote.setupFees > 0) {
      const method = getMethod(item.config.methodId);
      lines.push({
        quantity: 1,
        price_data: {
          currency: CURRENCY,
          unit_amount: item.quote.setupFees,
          product_data: {
            name: `${method?.setupFeeLabel ?? "Setup"} · ${item.title}`,
            description: `One-time fee, ${item.config.placements.length} placement(s)`,
            images: undefined,
            metadata: { order_id: order.id, item: String(i) },
          },
        },
      });
    }
    return lines;
  });

  const freeShipping = order.subtotal >= SHIPPING.freeOver;

  // Stripe only accepts public https image URLs; drop them on localhost.
  const isPublic = origin.startsWith("https://");
  if (!isPublic) lineItems.forEach((l) => (l.price_data.product_data.images = undefined));

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    client_reference_id: order.id,
    metadata: { order_id: order.id },
    payment_intent_data: { metadata: { order_id: order.id } },
    line_items: lineItems,
    shipping_address_collection: { allowed_countries: ["US"] },
    phone_number_collection: { enabled: true },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: freeShipping ? "Free standard shipping (5–7 business days)" : SHIPPING.standard.label,
          fixed_amount: { amount: freeShipping ? 0 : SHIPPING.standard.amount, currency: CURRENCY },
        },
      },
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: SHIPPING.express.label,
          fixed_amount: { amount: SHIPPING.express.amount, currency: CURRENCY },
        },
      },
    ],
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === "true" },
    allow_promotion_codes: true,
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
  });

  if (!session.url) throw new Error("Stripe did not return a checkout URL.");
  return { url: session.url, externalId: session.id };
}

// ---------------------------------------------------------------------------
// Shopify (Storefront API cart -> Shopify checkout, paid via Shopify Payments)
// ---------------------------------------------------------------------------

async function shopifyCheckout({ order, origin }: CheckoutContext) {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
  if (!domain || !token) throw new Error("SHOPIFY_STORE_DOMAIN and SHOPIFY_STOREFRONT_TOKEN must be set.");

  const lines: { merchandiseId: string; quantity: number; attributes: { key: string; value: string }[] }[] = [];
  const missing: string[] = [];

  order.items.forEach((item, i) => {
    const c = item.config;
    const attrs = [
      { key: "Order ref", value: `${order.id} #${i + 1}` },
      { key: "Method", value: c.methodId },
      ...c.placements.map((p) => ({
        key: `Artwork ${p.placementId}`,
        value: p.artwork ? new URL(p.artwork.url, origin).toString() : "—",
      })),
      ...c.placements
        .filter((p) => p.note)
        .map((p) => ({ key: `Where (${p.placementId})`, value: p.note!.slice(0, 120) })),
      ...c.placements
        .filter((p) => p.original)
        .map((p) => ({ key: `Original ${p.placementId}`, value: new URL(p.original!.url, origin).toString() })),
      ...(c.notes ? [{ key: "Notes", value: c.notes.slice(0, 250) }] : []),
    ];

    for (const [size, qty] of Object.entries(c.quantities)) {
      if (!qty) continue;
      const key = `${c.productId}:${c.materialId}:${c.colorId}:${size}`;
      const id = SHOPIFY_VARIANTS.garments[key];
      if (id) lines.push({ merchandiseId: id, quantity: qty, attributes: attrs });
      else missing.push(key);
    }
    for (const p of c.placements) {
      const key = `${c.methodId}:${p.placementId}`;
      const id = SHOPIFY_VARIANTS.prints[key];
      if (id) lines.push({ merchandiseId: id, quantity: item.quote.quantity, attributes: attrs });
      else if (getMethod(c.methodId)?.placementPrice[p.placementId as never]) missing.push(key);
    }
    if (item.quote.setupFees > 0) {
      const id = SHOPIFY_VARIANTS.setupFees[c.methodId];
      if (id) lines.push({ merchandiseId: id, quantity: c.placements.length, attributes: attrs });
      else missing.push(`setup:${c.methodId}`);
    }
  });

  if (missing.length) {
    throw new Error(`Shopify variant mapping is missing for: ${missing.join(", ")}. See src/lib/server/shopify-variants.ts.`);
  }

  const res = await fetch(`https://${domain}/api/${process.env.SHOPIFY_API_VERSION ?? "2026-10"}/graphql.json`, {
    method: "POST",
    headers: { "content-type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({
      query: `mutation CartCreate($input: CartInput!) {
        cartCreate(input: $input) { cart { id checkoutUrl } userErrors { field message } }
      }`,
      variables: { input: { lines, attributes: [{ key: "cottonfusion_order", value: order.id }] } },
    }),
  });
  const json = await res.json();
  const result = json?.data?.cartCreate;
  if (!res.ok || !result?.cart?.checkoutUrl) {
    const msg = result?.userErrors?.map((e: { message: string }) => e.message).join("; ") || json?.errors?.[0]?.message;
    throw new Error(`Shopify cart failed: ${msg ?? res.status}`);
  }
  return { url: result.cart.checkoutUrl as string, externalId: result.cart.id as string };
}
