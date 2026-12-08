"use client";

import Link from "next/link";
import { useState } from "react";
import { GarmentPreview } from "./garment-preview";
import { removeFromCart, useCart } from "@/lib/cart";
import { describeConfig, priceConfig } from "@/lib/pricing";
import { formatPrice, getColor, getPlacement, type ProductId } from "@/lib/catalog";

/** Show the back of the garment when everything is printed on the back. */
function thumbView(placements: { placementId: string }[]): "front" | "back" {
  const sides = placements.map((p) => getPlacement(p.placementId)?.view);
  return sides.includes("back") && !sides.includes("front") ? "back" : "front";
}

export function CartView() {
  const items = useCart();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const priced = items.map((item) => ({ item, result: priceConfig(item.config, { requireArtwork: true }) }));
  const total = priced.reduce((sum, p) => sum + (p.result.quote?.total ?? 0), 0);
  const hasInvalid = priced.some((p) => !p.result.ok);

  async function checkout() {
    setBusy(true);
    setErrors([]);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: items.map((i) => i.config) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error((data.errors ?? [data.error ?? "Checkout failed."]).join(" "));
      window.location.assign(data.url);
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "Checkout failed. Please try again."]);
      setBusy(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="panel bg-card flex flex-col items-center gap-4 p-10 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <p className="text-ink-muted">Start with a tee, a hoodie or a few yards of fabric.</p>
        <Link href="/design" className="btn btn-primary mt-2">
          Design yours
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <ul className="space-y-3">
        {priced.map(({ item, result }) => {
          const { title, details } = describeConfig(item.config);
          const color = getColor(item.config.colorId);
          return (
            <li key={item.id} className="panel bg-card flex gap-4 p-4">
              <div className="panel grid size-20 shrink-0 place-items-center bg-sunk p-1.5 sm:size-24">
                <GarmentPreview
                  productId={item.config.productId as ProductId}
                  colorHex={color?.hex ?? "#EDE6D6"}
                  prints={item.config.placements.map((p) => ({ placementId: p.placementId, imageUrl: p.artwork?.url }))}
                  view={thumbView(item.config.placements)}
                  className="size-full"
                  title={title}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-sans text-base font-semibold leading-snug tracking-normal">{title}</h2>
                  <p className="font-display shrink-0 text-lg">{result.quote ? formatPrice(result.quote.total) : "—"}</p>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{details}</p>
                {!result.ok && (
                  <p className="mt-2 text-sm text-madder">{result.errors.join(" ")}</p>
                )}
                <div className="mt-2 flex gap-1">
                  <Link
                    href={`/design/${item.config.productId}`}
                    className="inline-flex min-h-10 items-center rounded-md px-2 text-sm text-forest hover:bg-forest-tint"
                  >
                    Design another
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="min-h-10 rounded-md px-2 text-sm text-madder hover:bg-madder-tint"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="panel bg-card h-fit p-6 lg:sticky lg:top-24">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-muted">Subtotal</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-muted">Shipping</dt>
            <dd className="text-ink-muted">At checkout</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
          <span className="text-sm text-ink-muted">Total</span>
          <span className="font-display text-4xl">{formatPrice(total)}</span>
        </div>
        <button
          type="button"
          onClick={checkout}
          disabled={busy || hasInvalid}
          className="btn btn-primary mt-6 w-full"
        >
          {busy ? "Redirecting…" : "Checkout"}
        </button>
        {errors.length > 0 && (
          <p role="alert" className="mt-3 text-sm text-madder">
            {errors.join(" ")}
          </p>
        )}
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-muted">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          Secure payment with Stripe
        </p>
      </aside>
    </div>
  );
}
