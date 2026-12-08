import Link from "next/link";
import { GarmentPreview } from "@/components/garment-preview";
import {
  COLORS,
  METHODS,
  PRODUCTS,
  VOLUME_TIERS,
  formatPrice,
  getColor,
  methodsFor,
  type Product,
} from "@/lib/catalog";

const PREVIEW_COLOR: Record<string, string> = {
  tee: "forest",
  hoodie: "oat",
  crewneck: "linen",
  joggers: "espresso",
  fabric: "natural",
};

/** Lowest price for one finished piece: garment + cheapest single print. */
function fromPrice(product: Product): number {
  const prices = product.materials.flatMap((m) =>
    methodsFor(product, m).flatMap((method) =>
      product.placements.map((p) => method.placementPrice[p]).filter((v): v is number => v !== undefined),
    ),
  );
  return product.basePrice + (prices.length ? Math.min(...prices) : 0);
}

const STEPS = [
  { n: "01", title: "Choose your piece", body: "Pick a garment or fabric, the material and the colour." },
  { n: "02", title: "Upload your design", body: "Add artwork for each placement. PNG, JPG or PDF, we check every file by hand." },
  { n: "03", title: "We print and ship", body: "Printed to order in Florida and shipped in 5–7 business days." },
];

const FAQ = [
  {
    q: "Is there a minimum order?",
    a: "Not for direct-to-garment or fabric printing. Screen printing starts at 12 pieces and embroidery at 6.",
  },
  {
    q: "What files should I upload?",
    a: "A high-resolution PNG with a transparent background works best (300 dpi at print size). Vector PDFs are great for screen printing and embroidery.",
  },
  {
    q: "Can I mix sizes in one order?",
    a: "Yes. Quantities are added up across all sizes, and the total decides your volume discount.",
  },
  {
    q: "How do I pay?",
    a: "Checkout is handled by Stripe. You can pay with card, Apple Pay or Google Pay. We never see your card details.",
  },
  {
    q: "What if something is wrong with my order?",
    a: "If a print is damaged or doesn't match your approved artwork, we reprint it free of charge.",
  },
];

export default function HomePage() {
  const forest = getColor("forest")!;

  return (
    <>
      {/* Hero */}
      <section className="container-page grid items-center gap-10 pb-16 pt-10 md:grid-cols-[1.1fr_1fr] md:pt-20">
        <div className="space-y-6">
          <p className="eyebrow">Sustainably printed to order</p>
          <h1 className="text-[2.75rem] leading-[1.05] sm:text-6xl">
            Your design,
            <br />
            <em className="text-forest">beautifully printed.</em>
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-ink-muted">
            Custom prints on organic tees, hoodies, joggers and fabric by the yard. One piece or one thousand.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/design" className="btn btn-primary">
              Start designing
            </Link>
            <Link href="/#pricing" className="btn btn-secondary">
              See pricing
            </Link>
          </div>
        </div>

        <div className="card relative overflow-hidden !bg-sunk p-8 pb-0">
          <GarmentPreview
            productId="tee"
            colorHex={forest.hex}
            showAccentDot
            className="mx-auto w-full max-w-sm"
            title="Forest t-shirt with a printed design"
          />
          <div className="mt-6 grid grid-cols-3" aria-hidden>
            <span className="h-10 bg-ink" />
            <span className="h-10 bg-forest" />
            <span className="h-10 bg-brass" />
          </div>
        </div>
      </section>

      {/* Trust row */}
      <section aria-label="Why CottonFusion" className="border-y border-line bg-card/60">
        <ul className="container-page grid grid-cols-2 gap-y-4 py-6 text-sm text-ink-muted md:grid-cols-4">
          {["No minimums on DTG", "Organic cotton", "Ships in 5–7 business days", "Secure Stripe checkout"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-clay" aria-hidden />
              {t}
            </li>
          ))}
        </ul>
      </section>

      {/* Products */}
      <section id="products" className="container-page scroll-mt-20 py-20">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">What we print on</p>
            <h2 className="text-4xl">Pick your canvas</h2>
          </div>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <li key={p.id}>
              <Link
                href={`/design/${p.id}`}
                className="card group flex h-full flex-col overflow-hidden border border-transparent transition-colors hover:border-line"
              >
                <div className="bg-sunk/70 p-6">
                  <GarmentPreview
                    productId={p.id}
                    colorHex={getColor(PREVIEW_COLOR[p.id])!.hex}
                    className="mx-auto h-44 w-44 transition-transform duration-300 group-hover:scale-[1.03]"
                    title={p.name}
                  />
                </div>
                <div className="flex flex-1 items-end justify-between gap-4 p-5">
                  <div>
                    <h3 className="text-2xl">{p.name}</h3>
                    <p className="text-sm text-ink-muted">{p.tagline}</p>
                  </div>
                  <p className="shrink-0 text-right text-sm text-ink-muted">
                    from
                    <span className="font-display block text-xl text-ink">
                      {formatPrice(fromPrice(p))}
                      {p.unit === "yard" && <span className="text-sm text-ink-muted">/yd</span>}
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ink-muted">
          Available in {COLORS.filter((c) => c.id !== "natural").map((c) => c.name).join(", ")}.
        </p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 bg-sunk py-20">
        <div className="container-page">
          <p className="eyebrow mb-3">How it works</p>
          <h2 className="mb-10 text-4xl">
            Three steps, <em className="text-clay-deep">no fuss.</em>
          </h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="card p-6">
                <span className="font-display text-3xl text-forest">{s.n}</span>
                <h3 className="mt-4 text-xl">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Methods */}
      <section className="container-page py-20">
        <p className="eyebrow mb-3">Print methods</p>
        <h2 className="mb-10 text-4xl">The right technique for every design</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METHODS.map((m) => (
            <li key={m.id} className="card flex flex-col p-6">
              <h3 className="text-xl">{m.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{m.description}</p>
              <p className="mt-4">
                <span className="inline-block rounded-full bg-clay-tint px-3 py-1 text-xs font-medium text-clay-deep">
                  {m.minQuantity > 1 ? `From ${m.minQuantity} pieces` : "No minimum"}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container-page scroll-mt-20 pb-20">
        <div className="card grid gap-8 p-6 sm:p-10 md:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Volume pricing</p>
            <h2 className="text-4xl">The more you print, the less you pay</h2>
            <p className="mt-4 text-ink-muted">
              Discounts apply automatically to garments and prints across all sizes in an item. You always see the
              exact price before checkout.
            </p>
          </div>
          <table className="w-full self-center text-left">
            <caption className="sr-only">Volume discounts</caption>
            <thead>
              <tr className="border-b border-line text-sm text-ink-muted">
                <th scope="col" className="py-3 font-normal">Quantity</th>
                <th scope="col" className="py-3 text-right font-normal">Discount</th>
              </tr>
            </thead>
            <tbody className="font-display text-xl">
              <tr className="border-b border-line">
                <td className="py-3">1–11</td>
                <td className="py-3 text-right text-ink-muted">Standard price</td>
              </tr>
              {[...VOLUME_TIERS].reverse().map((t, i, arr) => (
                <tr key={t.min} className="border-b border-line last:border-0">
                  <td className="py-3">{arr[i + 1] ? `${t.min}–${arr[i + 1].min - 1}` : `${t.min}+`}</td>
                  <td className="py-3 text-right text-forest">−{Math.round(t.discount * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-20 pb-8">
        <p className="eyebrow mb-3">FAQ</p>
        <h2 className="mb-8 text-4xl">Good to know</h2>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-2">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-lg [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-2xl text-forest transition-transform group-open:rotate-45" aria-hidden>
                  +
                </span>
              </summary>
              <p className="pb-4 pr-8 leading-relaxed text-ink-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pt-16">
        <div className="card flex flex-col items-start gap-6 !bg-forest p-8 text-card sm:p-12 md:flex-row md:items-center md:justify-between">
          <h2 className="text-3xl sm:text-4xl">
            Ready when <em className="text-forest-light">you are.</em>
          </h2>
          <Link href="/design" className="btn bg-card text-forest hover:bg-page">
            Start designing
          </Link>
        </div>
      </section>
    </>
  );
}
