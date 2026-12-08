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
| Artwork, original files + order storage | `src/lib/server/storage.ts` |
| Upload rules (types, sizes, file signature checks) | `src/lib/upload-rules.ts` |

The server always re-prices the cart before checkout; prices sent by the browser are ignored.

## Customer files

For each print spot the customer can upload:

- a **preview image** (PNG, JPG, WEBP or PDF, up to 20 MB). It is shown on the garment.
- an **original design file** (AI, PSD, EPS, SVG, TIFF, PDF or ZIP, up to 100 MB). This is what gets printed.

One of the two is required. Every file is checked by its content, not only its name. Original files are stored apart from
the preview images (`DATA_DIR/originals`) and are only ever served as downloads (`/api/original/...`), never shown on the site.
Both links are saved in the order (`DATA_DIR/orders/<id>.json`) and in Shopify line-item attributes.

## Before going live

- **Large uploads on Vercel:** Vercel limits request bodies to about 4.5 MB, so 100 MB originals must upload
  straight to Vercel Blob / S3 from the browser (client upload) instead of through `/api/upload`.
- **Storage:** uploads and orders are saved to `DATA_DIR` on disk. That's fine on a server with a persistent disk
  (VPS, Render, Railway, Fly). On Vercel the disk is temporary, so swap `storage.ts` for Vercel Blob / S3 and a database.
- **Tax:** set up Stripe Tax and set `STRIPE_AUTOMATIC_TAX=true`.
- **Emails:** add an order confirmation / print-team notification in `src/app/api/webhooks/stripe/route.ts`.
- **Shopify (optional):** fill `src/lib/server/shopify-variants.ts` and recreate volume discounts in Shopify.
