# CottonFusion

Custom print shop: t-shirts, hoodies, sweatshirts, joggers and fabric by the yard.
Mobile-first storefront with a print configurator, artwork upload, cart and Stripe Checkout.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Stripe Checkout (Shopify optional)
**Design:** "Forest & Thread": cotton #F6F5EF, forest #264F3F, brass thread #B5904F; Bodoni Moda + Archivo; woven-label logo, hang-tag prices.

## Run locally

```bash
npm install
cp .env.example .env.local   # CHECKOUT_PROVIDER=demo works without any keys
npm run dev                  # http://localhost:3000
```

## Turn on Stripe payments

1. In `.env.local`: `CHECKOUT_PROVIDER=stripe` and `STRIPE_SECRET_KEY=sk_test_...`
2. Webhook locally: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`, then put the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`.
3. Test card: `4242 4242 4242 4242`, any future date, any CVC.
4. In production add the webhook in Stripe Dashboard → Developers → Webhooks with the events
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`.

## Where things live

| What | File |
| --- | --- |
| Products, materials, colours, print methods, prices, volume discounts | `src/lib/catalog.ts` |
| Validation + pricing (same code in browser and server) | `src/lib/pricing.ts` |
| Design tokens (colours, fonts, radii) | `src/app/globals.css` |
| Configurator UI | `src/components/configurator.tsx` |
| Checkout providers (stripe / shopify / demo), shipping rates | `src/lib/server/checkout.ts` |
| Artwork + order storage | `src/lib/server/storage.ts` |

The server always re-prices the cart before checkout; prices sent by the browser are ignored.

## Before going live

- **Storage:** uploads and orders are saved to `DATA_DIR` on disk. That's fine on a server with a persistent disk
  (VPS, Render, Railway, Fly). On Vercel the disk is temporary, so swap `storage.ts` for Vercel Blob / S3 and a database.
- **Tax:** set up Stripe Tax and set `STRIPE_AUTOMATIC_TAX=true`.
- **Emails:** add an order confirmation / print-team notification in `src/app/api/webhooks/stripe/route.ts`.
- **Shopify (optional):** fill `src/lib/server/shopify-variants.ts` and recreate volume discounts in Shopify.
