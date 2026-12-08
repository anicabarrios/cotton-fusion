import Link from "next/link";
import { GarmentPreview } from "@/components/garment-preview";
import { HangTag } from "@/components/hang-tag";
import {
  COLORS,
  METHODS,
  PRODUCTS,
  VOLUME_TIERS,
  formatPrice,
  getColor,
  getMaterial,
  methodsFor,
  type Product,
} from "@/lib/catalog";

const TILE_COLOR: Record<string, string> = {
  tee: "linen",
  hoodie: "forest",
  crewneck: "oat",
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
  {
    title: "Pick your piece",
    body: "Choose a garment or fabric, then the material and colour.",
  },
  {
    title: "Add your artwork",
    body: "Upload a file for each spot you want printed. We check every file by hand before printing.",
  },
  {
    title: "We print and ship",
    body: "Your order is printed in Florida and ships within 5–7 business days.",
  },
];

const FAQ = [
  {
    q: "Is there a minimum order?",
    a: "Not for digital printing on garments or fabric. Screen printing starts at 12 pieces.",
  },
  {
    q: "What files work best?",
    a: "Upload a PNG or JPG so you can see your design on the garment. For the sharpest print, also add your original file: AI, PSD, EPS, SVG, TIFF, PDF or ZIP, up to 100 MB. We print from the original.",
  },
  {
    q: "Can I mix sizes?",
    a: "Yes. Quantities add up across all sizes, and the total sets your volume discount.",
  },
  {
    q: "How do I pay?",
    a: "Checkout runs on Stripe: card, Apple Pay or Google Pay. Your card details never reach our servers.",
  },
  {
    q: "What if a print comes out wrong?",
    a: "If a print is damaged or doesn't match the artwork you uploaded, we reprint it at no cost.",
  },
];

const TIER_LABELS = ["1–11", "12–24", "25–49", "50–99", "100+"];

export default function HomePage() {
  const tee = PRODUCTS.find((p) => p.id === "tee")!;
  const linen = getColor("linen")!;
  const teeDtg = tee.basePrice + 900; // organic tee + DTG front print
  const tiers = [0, ...[...VOLUME_TIERS].reverse().map((t) => t.discount)];
  const garmentColors = COLORS.filter((c) => c.id !== "natural");

  return (
    <>
      {/* Hero: forest cloth field */}
      <section className="weave relative overflow-hidden bg-forest text-page">
        <div className="container-page grid items-center gap-4 pb-0 pt-12 md:grid-cols-[1.05fr_1fr] md:gap-10 md:pb-20 md:pt-20">
          <div className="relative z-10">
            <h1 className="text-[3.1rem] sm:text-7xl lg:text-[5.6rem]">Your design, beautifully printed.</h1>
            <p className="mt-5 max-w-[30rem] text-[17px] leading-relaxed text-page/80 sm:mt-6 sm:text-lg">
              Organic tees, hoodies, joggers and fabric by the yard, printed to order in Florida. Order one piece or a
              thousand.
            </p>
            <div className="mt-7 flex gap-3 sm:mt-8">
              <Link href="/design" className="btn btn-light flex-1 px-4 sm:flex-none sm:px-7">
                Design yours
              </Link>
              <Link href="/#pricing" className="btn btn-ghost-light flex-1 px-4 sm:flex-none sm:px-7">
                See prices
              </Link>
            </div>
            <ul className="mt-10 hidden gap-6 text-sm text-page/70 sm:flex">
              <li>No minimum on digital print</li>
              <li>Ships in 5–7 business days</li>
              <li>Secure checkout with Stripe</li>
            </ul>
          </div>

          <div className="relative mx-auto -mt-2 w-[88%] max-w-[30rem] translate-y-6 sm:mt-0 sm:w-full md:translate-y-0">
            <GarmentPreview
              productId="tee"
              colorHex={linen.hex}
              demo
              className="relative w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.25)]"
              title="Linen organic cotton tee with a printed sunset"
            />
            <HangTag
              swing
              angle={-8}
              note="Organic cotton tee"
              price={formatPrice(teeDtg)}
              className="absolute right-[5%] top-[38%]"
            />
          </div>
        </div>
      </section>

      {/* Products */}
      <section id="products" className="scroll-mt-20 pt-20 md:pt-28">
        <div className="container-page mb-10 grid gap-4 md:grid-cols-2 md:items-end">
          <h2 className="text-5xl md:text-6xl">Choose what we print on</h2>
          <p className="max-w-md text-ink-muted md:justify-self-end">
            Every piece is organic or recycled cotton, and nothing is printed until you order it.
          </p>
        </div>

        <ul className="no-scrollbar container-page flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto pb-2 sm:scroll-px-8 md:grid md:grid-cols-12 md:grid-rows-2 md:gap-4 md:overflow-visible">
          {PRODUCTS.map((p, i) => {
            const feature = i === 0;
            const material = getMaterial(p.materials[0])!;
            return (
              <li
                key={p.id}
                className={`w-[78vw] shrink-0 snap-start sm:w-[22rem] md:w-auto ${feature ? "md:col-span-6 md:row-span-2" : "md:col-span-3"}`}
              >
                <Link href={`/design/${p.id}`} className="group flex h-full flex-col">
                  <div className="panel relative flex flex-1 items-center justify-center overflow-hidden bg-sunk px-6 pb-4 pt-10">
                    <GarmentPreview
                      productId={p.id}
                      colorHex={getColor(TILE_COLOR[p.id])!.hex}
                      demo
                      className={`w-full transition-transform duration-500 group-hover:-translate-y-1 ${feature ? "max-w-[26rem]" : "max-w-[13rem]"}`}
                      title={p.name}
                    />
                    <HangTag
                      size="sm"
                      angle={i % 2 ? 7 : -7}
                      note="from"
                      price={`${formatPrice(fromPrice(p))}${p.unit === "yard" ? "/yd" : ""}`}
                      className="absolute right-5 top-0"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-3 pt-3">
                    <h3 className={feature ? "text-xl" : "text-lg"}>{p.name}</h3>
                    <span className="text-sm text-ink-muted">{material.name}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="container-page mt-14 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p className="max-w-sm text-ink-muted">
            Garments come in {garmentColors.length} colours. Fabric is printed on natural cotton canvas or recycled twill.
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-3">
            {garmentColors.map((c) => (
              <li key={c.id} className="flex items-center gap-2 text-sm">
                <span className="weave size-6 rounded-full ring-1 ring-ink/15" style={{ backgroundColor: c.hex }} aria-hidden />
                {c.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works (a real sequence) */}
      <section id="how-it-works" className="mt-24 scroll-mt-20 bg-sunk py-20 md:mt-32 md:py-28">
        <div className="container-page">
          <h2 className="max-w-xl text-5xl md:text-6xl">From your file to your door</h2>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            <div className="stitch absolute left-6 right-6 top-6 hidden md:block" aria-hidden />
            <div className="stitch-v absolute bottom-6 left-6 top-6 md:hidden" aria-hidden />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-5 md:block">
                <span className="font-display relative grid size-12 shrink-0 place-items-center rounded-full bg-forest text-2xl text-page">
                  {i + 1}
                </span>
                <div className="md:mt-6">
                  <h3 className="text-xl">{s.title}</h3>
                  <p className="mt-2 max-w-xs leading-relaxed text-ink-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Methods: a comparison, so a table */}
      <section className="container-page py-20 md:py-28">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-5xl md:text-6xl">Three ways to print</h2>
            <p className="mt-4 max-w-xs text-ink-muted">Not sure which one? Pick your piece and we only show what works on it.</p>
          </div>
          <table className="w-full text-left">
            <caption className="sr-only">Print methods compared</caption>
            <thead className="hidden text-sm text-ink-muted md:table-header-group">
              <tr className="border-b border-ink/20">
                <th scope="col" className="pb-3 font-normal">Method</th>
                <th scope="col" className="pb-3 font-normal">Best for</th>
                <th scope="col" className="pb-3 text-right font-normal">Minimum</th>
              </tr>
            </thead>
            <tbody>
              {METHODS.map((m) => (
                <tr key={m.id} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-5 md:table-row">
                  <th scope="row" className="font-display text-2xl font-medium md:py-5 md:pr-6 md:align-top">
                    {m.name}
                  </th>
                  <td className="order-3 col-span-2 mt-1 text-ink-muted md:py-5 md:pr-6 md:align-top">
                    {m.description}
                    {m.setupFeePerPlacement > 0 && (
                      <span className="mt-1 block text-sm">
                        {m.setupFeeLabel}: {formatPrice(m.setupFeePerPlacement)} once per print spot
                      </span>
                    )}
                  </td>
                  <td className="text-right text-sm md:py-5 md:align-top md:text-base">
                    {m.minQuantity > 1 ? `${m.minQuantity} pieces` : "None"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing: the discount as a rising scale */}
      <section id="pricing" className="container-page scroll-mt-20">
        <div className="panel weave bg-forest px-6 py-12 text-page sm:px-12 md:py-16">
          <div className="grid gap-12 md:grid-cols-[1fr_1.3fr] md:items-end">
            <div>
              <h2 className="text-5xl md:text-6xl">Order more, pay less per piece</h2>
              <p className="mt-5 max-w-sm leading-relaxed text-page/80">
                The discount applies automatically across all sizes in an item. An organic tee with a full-colour front
                print is {formatPrice(teeDtg)} on its own and{" "}
                {formatPrice(Math.round(teeDtg * (1 - VOLUME_TIERS[0].discount)))} each from 100 pieces.
              </p>
            </div>
            <ol className="flex h-64 items-end gap-1.5 sm:gap-3" aria-label="Volume discounts">
              {tiers.map((d, i) => (
                <li key={TIER_LABELS[i]} className="flex h-full flex-1 flex-col justify-end text-center">
                  <span className="font-display mb-2 text-lg sm:text-3xl">{d ? `−${Math.round(d * 100)}%` : "—"}</span>
                  <span
                    className="block rounded-t-[2px] bg-page/90"
                    style={{ height: `${22 + i * 17}%`, opacity: 0.35 + i * 0.16 }}
                    aria-hidden
                  />
                  <span className="mt-3 text-xs text-page/75 sm:text-sm">{TIER_LABELS[i]}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-page scroll-mt-20 py-20 md:py-28">
        <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-5xl md:text-6xl">Questions, answered</h2>
            <p className="mt-4 text-ink-muted">
              Something else? Write to{" "}
              <a href="mailto:hello@cottonfusion.com" className="text-forest underline decoration-brass underline-offset-4">
                hello@cottonfusion.com
              </a>
              .
            </p>
          </div>
          <div className="border-t border-ink/20">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/20 text-forest transition-transform duration-300 group-open:rotate-45"
                    aria-hidden
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.5">
                      <path d="M6 1v10M1 6h10" />
                    </svg>
                  </span>
                </summary>
                <p className="max-w-[60ch] pb-6 pr-10 leading-relaxed text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing */}
      <section className="container-page">
        <div className="panel relative grid items-center gap-8 overflow-hidden bg-sunk px-6 pt-12 sm:px-12 md:grid-cols-[1.2fr_1fr] md:py-14">
          <div>
            <h2 className="text-5xl md:text-6xl">Start with a single piece.</h2>
            <p className="mt-4 max-w-sm text-ink-muted">
              See your design on the garment and the exact price before you pay.
            </p>
            <Link href="/design" className="btn btn-primary mt-8">
              Design yours
            </Link>
          </div>
          <GarmentPreview
            productId="hoodie"
            colorHex={getColor("forest")!.hex}
            demo
            className="mx-auto -mb-6 w-full max-w-[20rem] md:absolute md:-bottom-10 md:right-10 md:mb-0 md:max-w-[22rem]"
            title="Forest hoodie with a printed sunset"
          />
        </div>
      </section>
    </>
  );
}
