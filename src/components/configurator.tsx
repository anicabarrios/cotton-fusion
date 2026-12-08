"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GarmentPreview, hasBackView } from "./garment-preview";
import { ArtworkUpload } from "./artwork-upload";
import { HangTag } from "./hang-tag";
import {
  COLORS,
  MATERIALS,
  formatPrice,
  getColor,
  getMethod,
  getPlacement,
  getProduct,
  methodsFor,
  placementsFor,
  type Product,
  type ProductId,
} from "@/lib/catalog";
import {
  MAX_NOTES_LENGTH,
  MAX_PLACEMENT_NOTE,
  priceConfig,
  type PlacementChoice,
  type PrintConfig,
} from "@/lib/pricing";
import { addToCart } from "@/lib/cart";

function initialConfig(product: Product): PrintConfig {
  const materialId = product.materials[0];
  const method = methodsFor(product, materialId)[0];
  const firstPlacement = placementsFor(product, method.id)[0];
  return {
    productId: product.id,
    materialId,
    colorId: product.colors[0],
    methodId: method.id,
    placements: firstPlacement ? [{ placementId: firstPlacement.id }] : [],
    quantities: product.unit === "yard" ? { yard: 2 } : { M: 1 },
    notes: "",
  };
}

const PLACEMENT_GROUPS = [
  { view: "front", label: "Front & sleeves" },
  { view: "back", label: "Back" },
  { view: "other", label: "Anywhere else" },
] as const;

/** Keeps method and placements valid after the material or method changes. */
function normalize(product: Product, config: PrintConfig): PrintConfig {
  const methods = methodsFor(product, config.materialId);
  const methodId = methods.some((m) => m.id === config.methodId) ? config.methodId : methods[0].id;
  const allowed = placementsFor(product, methodId).map((p) => p.id as string);
  let placements = config.placements.filter((p) => allowed.includes(p.placementId));
  // Only re-add a default when a material/method change removed every chosen spot,
  // never when the customer unticked the last one themselves.
  if (placements.length === 0 && config.placements.length > 0 && allowed[0]) placements = [{ placementId: allowed[0] }];
  return { ...config, methodId, placements };
}

export function Configurator({ productId }: { productId: ProductId }) {
  const product = getProduct(productId)!;
  const router = useRouter();
  const [config, setConfig] = useState<PrintConfig>(() => initialConfig(product));
  const [attempted, setAttempted] = useState(false);
  const canTurn = hasBackView(product.id);
  // "both" shows front and back side by side, so every print is visible at once.
  const [view, setView] = useState<"both" | "front" | "back">(canTurn ? "both" : "front");
  const errorsRef = useRef<HTMLDivElement>(null);

  const update = (patch: Partial<PrintConfig>) => setConfig((c) => normalize(product, { ...c, ...patch }));

  const result = useMemo(() => priceConfig(config, { requireArtwork: true }), [config]);
  const quote = result.quote;
  const method = getMethod(config.methodId)!;
  const color = getColor(config.colorId)!;
  const methods = methodsFor(product, config.materialId);
  const placements = placementsFor(product, config.methodId);
  const unitWord = product.unit === "yard" ? "yd" : "pc";

  function togglePlacement(id: string) {
    const exists = config.placements.some((p) => p.placementId === id);
    setConfig((c) =>
      normalize(product, {
        ...c,
        placements: exists
          ? c.placements.filter((p) => p.placementId !== id)
          : [...c.placements, { placementId: id }],
      }),
    );
    // In a single-side view, turn the garment to the spot just picked.
    const side = getPlacement(id)?.view;
    if (!exists && view !== "both" && (side === "front" || side === "back")) setView(side);
  }

  /** Functional update, so two uploads finishing at once don't overwrite each other. */
  function updatePlacement(id: string, patch: Partial<PlacementChoice>) {
    setConfig((c) => ({
      ...c,
      placements: c.placements.map((x) => (x.placementId === id ? { ...x, ...patch } : x)),
    }));
  }

  function setQty(sizeId: string, qty: number) {
    const next = { ...config.quantities };
    const clean = Math.max(0, Math.min(9999, Math.floor(Number.isFinite(qty) ? qty : 0)));
    if (clean === 0) delete next[sizeId];
    else next[sizeId] = clean;
    update({ quantities: next });
  }

  function handleAdd() {
    setAttempted(true);
    if (!result.ok) {
      requestAnimationFrame(() => errorsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    addToCart(config);
    router.push("/cart");
  }

  const previewPrints = config.placements.map((p) => ({ placementId: p.placementId, imageUrl: p.artwork?.url }));
  const errors = !result.ok ? result.errors : [];
  const warnings = result.ok ? result.warnings : [];

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12">
      {/* Preview + summary (sticky on desktop) */}
      <aside className="md:sticky md:top-24 md:self-start">
        <div className={`panel relative bg-sunk pb-6 ${view === "both" ? "px-3 pt-16 sm:px-4" : "px-6 pt-12"}`}>
          {quote && quote.quantity > 0 && (
            <HangTag
              angle={-7}
              size={view === "both" ? "sm" : "md"}
              note={`${quote.quantity} ${product.unit === "yard" ? "yd" : quote.quantity === 1 ? "piece" : "pieces"}`}
              price={formatPrice(quote.total)}
              className="absolute right-4 top-0 z-10 hidden sm:flex"
            />
          )}
          {view === "both" ? (
            <div className="grid grid-cols-2 gap-1">
              {(["front", "back"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setView(side)}
                  className="group rounded-[var(--radius-control)] pb-2 transition-colors hover:bg-page/50"
                  aria-label={`Enlarge ${side} view`}
                >
                  <GarmentPreview
                    productId={product.id}
                    colorHex={color.hex}
                    view={side}
                    prints={previewPrints}
                    className="aspect-square w-full"
                    title={`${color.name} ${product.name}, ${side}`}
                  />
                  <span className="block text-center text-sm capitalize text-ink-muted group-hover:text-ink">{side}</span>
                </button>
              ))}
            </div>
          ) : (
            <GarmentPreview
              productId={product.id}
              colorHex={color.hex}
              view={view}
              prints={previewPrints}
              className="mx-auto aspect-square w-full max-w-[22rem]"
              title={`${color.name} ${product.name}, ${view} view`}
            />
          )}
          {canTurn && (
            <div className="mt-3 flex justify-center">
              <div role="group" aria-label="Garment side" className="inline-flex rounded-full bg-page p-1">
                {(["both", "front", "back"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className="min-h-9 rounded-full px-4 text-sm text-ink-muted transition-colors aria-pressed:bg-forest aria-pressed:text-page sm:px-5"
                  >
                    {v === "both" ? "Both sides" : v === "front" ? "Front" : "Back"}
                  </button>
                ))}
              </div>
            </div>
          )}
          {config.placements.length > 0 && (
            <p className="mt-3 text-center text-xs text-ink-muted">
              Printing on:{" "}
              {config.placements
                .map((p) => {
                  const name = getPlacement(p.placementId)?.name;
                  return p.note?.trim() ? `${name} (${p.note.trim()})` : name;
                })
                .join(", ")}
            </p>
          )}
          {/* Spots we can't draw ("Somewhere else") get their artwork shown here instead */}
          {config.placements
            .filter((p) => getPlacement(p.placementId)?.view === "other" && p.artwork && !/\.pdf$/i.test(p.artwork.url))
            .map((p) => (
              <div key={p.placementId} className="mx-auto mt-3 flex max-w-xs items-center gap-3 rounded-[var(--radius-control)] bg-page/70 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- user upload */}
                <img src={p.artwork!.url} alt="" className="size-12 rounded object-contain" />
                <span className="text-xs text-ink-muted">
                  <span className="block font-medium text-ink">{getPlacement(p.placementId)?.name}</span>
                  {p.note?.trim() || "Tell us where below"}
                </span>
              </div>
            ))}
        </div>

        <div className="panel bg-card mt-4 hidden p-6 md:block">
          <Summary product={product} quote={quote} method={method.setupFeeLabel} unitWord={unitWord} />
          <button type="button" onClick={handleAdd} className="btn btn-primary mt-6 w-full">
            Add to cart
          </button>
        </div>
      </aside>

      {/* Options */}
      <div className="space-y-10">
        <header>
          <h1 className="text-4xl sm:text-5xl">
            Custom {product.name.toLowerCase()}
          </h1>
          <p className="mt-2 text-ink-muted">{product.description}</p>
        </header>

        <Step n={1} title="Material">
          <div className="grid gap-2" role="radiogroup" aria-label="Material">
            {product.materials.map((id) => {
              const m = MATERIALS.find((x) => x.id === id)!;
              return (
                <label key={id} className="option flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="material"
                    className="mt-1 accent-forest"
                    checked={config.materialId === id}
                    onChange={() => update({ materialId: id })}
                  />
                  <span className="flex-1">
                    <span className="flex justify-between gap-2 font-medium">
                      {m.name}
                      {m.upcharge > 0 && <span className="text-sm text-ink-muted">+{formatPrice(m.upcharge)}</span>}
                    </span>
                    <span className="block text-sm text-ink-muted">{m.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </Step>

        {product.colors.length > 1 && (
          <Step n={2} title="Colour" aside={color.name}>
            <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Colour">
              {product.colors.map((id) => {
                const c = COLORS.find((x) => x.id === id)!;
                return (
                  <label key={id} className="relative cursor-pointer" title={c.name}>
                    <input
                      type="radio"
                      name="color"
                      className="peer sr-only"
                      checked={config.colorId === id}
                      onChange={() => update({ colorId: id })}
                    />
                    <span className="sr-only">{c.name}</span>
                    <span
                      className="weave block size-11 rounded-full border border-ink/15 ring-offset-2 ring-offset-page transition peer-checked:ring-2 peer-checked:ring-forest peer-focus-visible:ring-2 peer-focus-visible:ring-forest"
                      style={{ background: c.hex }}
                      aria-hidden
                    />
                  </label>
                );
              })}
            </div>
          </Step>
        )}

        <Step n={product.colors.length > 1 ? 3 : 2} title="Print method">
          <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Print method">
            {methods.map((m) => (
              <label key={m.id} className="option flex cursor-pointer items-start gap-3">
                <input
                  type="radio"
                  name="method"
                  className="mt-1 accent-forest"
                  checked={config.methodId === m.id}
                  onChange={() => update({ methodId: m.id })}
                />
                <span>
                  <span className="block font-medium">{m.name}</span>
                  <span className="block text-sm text-ink-muted">{m.description}</span>
                  <span className="mt-1 block text-xs text-ink-muted">
                    {m.minQuantity > 1 ? `Min. ${m.minQuantity}` : "No minimum"}
                    {m.setupFeePerPlacement > 0 &&
                      ` · ${m.setupFeeLabel} ${formatPrice(m.setupFeePerPlacement)}/placement`}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </Step>

        <Step n={product.colors.length > 1 ? 4 : 3} title={placements.length > 1 ? "Where to print" : "Artwork"}>
          {placements.length > 1 && (
            <div className="space-y-4">
              {PLACEMENT_GROUPS.map((group) => {
                const items = placements.filter((p) => p.view === group.view);
                if (!items.length) return null;
                return (
                  <fieldset key={group.view}>
                    <legend className="mb-2 text-sm text-ink-muted">
                      {group.view === "front" && !items.some((p) => p.id.includes("sleeve")) ? "Front" : group.label}
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {items.map((p) => {
                        const on = config.placements.some((c) => c.placementId === p.id);
                        const price = method.placementPrice[p.id] ?? 0;
                        return (
                          <label
                            key={p.id}
                            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brass ${
                              on ? "border-forest bg-forest text-page" : "border-line bg-card hover:border-ink/35"
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="sr-only"
                              checked={on}
                              onChange={() => togglePlacement(p.id)}
                            />
                            <span aria-hidden className={`text-base leading-none ${on ? "" : "text-forest"}`}>
                              {on ? "✓" : "+"}
                            </span>
                            {p.name}
                            {price > 0 && (
                              <span className={on ? "text-page/70" : "text-ink-muted"}>+{formatPrice(price)}</span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
              <p className="text-xs text-ink-muted">Prices are per piece. Left and right mean the wearer&apos;s left and right.</p>
            </div>
          )}

          <div className={`grid gap-3 ${placements.length > 1 ? "mt-6" : ""}`}>
            {config.placements.length === 0 && (
              <p className="rounded-[var(--radius-control)] border border-dashed border-line p-4 text-sm text-ink-muted">
                Pick at least one spot above, then add your design for it.
              </p>
            )}
            {config.placements.map((choice) => {
              const p = placements.find((x) => x.id === choice.placementId);
              if (!p) return null;
              return (
                <div key={p.id} className="option !border-forest/40 !bg-card">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-base">{p.name}</h3>
                    <span className="text-xs text-ink-muted">Max {p.maxSize}</span>
                  </div>
                  {p.needsNote && (
                    <div className="mt-3">
                      <label htmlFor={`note-${p.id}`} className="text-sm">
                        Where should we print it?
                      </label>
                      <input
                        id={`note-${p.id}`}
                        type="text"
                        maxLength={MAX_PLACEMENT_NOTE}
                        value={choice.note ?? ""}
                        onChange={(e) => updatePlacement(p.id, { note: e.target.value })}
                        placeholder="e.g. lower back, right hip, inside the collar"
                        className="mt-1.5 h-12 w-full rounded-[var(--radius-control)] border border-line bg-page px-3 placeholder:text-ink-muted/70 focus:border-forest focus:outline-none"
                      />
                    </div>
                  )}
                  <ArtworkUpload
                    label={p.needsNote ? "this spot" : p.name.toLowerCase()}
                    value={choice.artwork}
                    onChange={(artwork) => updatePlacement(p.id, { artwork })}
                  />
                  <ArtworkUpload
                    kind="original"
                    label={p.needsNote ? "this spot" : p.name.toLowerCase()}
                    value={choice.original}
                    onChange={(original) => updatePlacement(p.id, { original })}
                  />
                </div>
              );
            })}
          </div>
        </Step>

        <Step
          n={product.colors.length > 1 ? 5 : 4}
          title={product.unit === "yard" ? "How many yards?" : "Sizes & quantities"}
          aside={quote ? `${quote.quantity} ${product.unit === "yard" ? "yd" : "pcs"}` : undefined}
        >
          <div className={product.unit === "yard" ? "max-w-xs" : "grid grid-cols-2 gap-2 sm:grid-cols-3"}>
            {product.sizes.map((s) => (
              <QuantityField
                key={s.id}
                label={s.label}
                note={s.upcharge > 0 ? `+${formatPrice(s.upcharge)}` : undefined}
                value={config.quantities[s.id] ?? 0}
                onChange={(q) => setQty(s.id, q)}
              />
            ))}
          </div>
          {method.minQuantity > 1 && (
            <p className="mt-3 text-sm text-ink-muted">
              {method.name} starts at {method.minQuantity} pieces in total (sizes can be mixed).
            </p>
          )}
        </Step>

        <Step n={product.colors.length > 1 ? 6 : 5} title="Notes" optional>
          <label htmlFor="notes" className="sr-only">
            Notes for our print team
          </label>
          <textarea
            id="notes"
            rows={3}
            maxLength={MAX_NOTES_LENGTH}
            value={config.notes}
            onChange={(e) => setConfig((c) => ({ ...c, notes: e.target.value }))}
            placeholder="Print colours, exact size, deadline…"
            className="w-full rounded-[var(--radius-control)] border border-line bg-card p-3 placeholder:text-ink-muted/70 focus:border-forest focus:outline-none"
          />
        </Step>

        {(attempted && errors.length > 0) || warnings.length > 0 ? (
          <div ref={errorsRef} className="space-y-2">
            {attempted && errors.length > 0 && (
              <div role="alert" className="rounded-[var(--radius-control)] bg-madder-tint p-4 text-sm text-madder">
                <p className="font-medium">Almost there:</p>
                <ul className="mt-1 list-disc pl-5">
                  {errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
            {warnings.map((w) => (
              <p key={w} className="text-sm text-ink-muted">
                {w}
              </p>
            ))}
          </div>
        ) : (
          <div ref={errorsRef} />
        )}

        {/* Summary on mobile, above the sticky bar */}
        <div className="panel bg-card p-6 md:hidden">
          <Summary product={product} quote={quote} method={method.setupFeeLabel} unitWord={unitWord} />
        </div>
      </div>

      {/* Sticky add-to-cart bar on mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-page/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <div className="container-page flex items-center justify-between gap-4 py-3">
          <div>
            <p className="font-display text-[1.75rem] leading-none">{quote ? formatPrice(quote.total) : "—"}</p>
            {quote && quote.quantity > 0 && (
              <p className="mt-1 text-xs text-ink-muted">
                {formatPrice(quote.perUnit)}/{unitWord}
                {quote.discountRate > 0 && ` · ${Math.round(quote.discountRate * 100)}% off`}
              </p>
            )}
          </div>
          <button type="button" onClick={handleAdd} className="btn btn-primary">
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({
  n,
  title,
  aside,
  optional,
  children,
}: {
  n: number;
  title: string;
  aside?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`step-${n}`}>
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 id={`step-${n}`} className="flex items-center gap-3 text-[1.7rem]">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-forest font-sans text-sm font-semibold text-page">
            {n}
          </span>
          {title}
          {optional && <span className="font-sans text-sm tracking-normal text-ink-muted">optional</span>}
        </h2>
        {aside && <span className="text-sm text-ink-muted">{aside}</span>}
      </div>
      {children}
    </section>
  );
}

function QuantityField({
  label,
  note,
  value,
  onChange,
}: {
  label: string;
  note?: string;
  value: number;
  onChange: (q: number) => void;
}) {
  const id = `qty-${label}`;
  return (
    <div className={`rounded-[var(--radius-control)] border p-2 ${value > 0 ? "border-forest bg-forest-tint" : "border-line bg-card"}`}>
      <label htmlFor={id} className="flex justify-between px-1 text-sm font-medium">
        {label}
        {note && <span className="text-xs font-normal text-ink-muted">{note}</span>}
      </label>
      <div className="mt-1 flex items-center">
        <button
          type="button"
          aria-label={`Fewer ${label}`}
          onClick={() => onChange(value - 1)}
          disabled={value <= 0}
          className="grid size-10 place-items-center rounded-md text-xl hover:bg-card disabled:opacity-30"
        >
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={9999}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onFocus={(e) => e.target.select()}
          className="h-10 w-full min-w-0 bg-transparent text-center tabular-nums [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`More ${label}`}
          onClick={() => onChange(value + 1)}
          className="grid size-10 place-items-center rounded-md text-xl hover:bg-card"
        >
          +
        </button>
      </div>
    </div>
  );
}

function Summary({
  product,
  quote,
  method,
  unitWord,
}: {
  product: Product;
  quote?: ReturnType<typeof priceConfig>["quote"];
  method?: string;
  unitWord: string;
}) {
  if (!quote) return <p className="text-sm text-ink-muted">Choose your options to see the price.</p>;
  const rows: [string, number][] = [
    [product.unit === "yard" ? "Fabric" : "Garments", quote.garments],
    ["Printing", quote.prints],
  ];
  if (quote.discount > 0) rows.push([`Volume discount (${Math.round(quote.discountRate * 100)}%)`, -quote.discount]);
  if (quote.setupFees > 0) rows.push([`${method ?? "Setup"} (one-time)`, quote.setupFees]);

  return (
    <div>
      <dl className="space-y-2 text-sm">
        {rows.map(([label, amount]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-ink-muted">{label}</dt>
            <dd className={amount < 0 ? "text-forest" : ""}>
              {amount < 0 ? `−${formatPrice(-amount)}` : formatPrice(amount)}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
        <div>
          <p className="text-sm text-ink-muted">Total</p>
          {quote.quantity > 0 && (
            <p className="text-xs text-ink-muted">
              {formatPrice(quote.perUnit)}/{unitWord} · shipping at checkout
            </p>
          )}
        </div>
        <p className="font-display text-4xl">{formatPrice(quote.total)}</p>
      </div>
    </div>
  );
}
