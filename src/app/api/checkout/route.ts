import { priceConfig, type PrintConfig } from "@/lib/pricing";
import { activeProvider, createCheckout } from "@/lib/server/checkout";
import { buildItems, newOrderId, saveOrder, type Order } from "@/lib/server/orders";

const MAX_ITEMS = 20;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const configs = (body as { items?: unknown })?.items;
  if (!Array.isArray(configs) || configs.length === 0) {
    return Response.json({ error: "Your cart is empty." }, { status: 400 });
  }
  if (configs.length > MAX_ITEMS) {
    return Response.json({ error: `A cart can hold up to ${MAX_ITEMS} items.` }, { status: 400 });
  }

  // Re-price everything on the server. Prices from the browser are never used.
  const priced = [];
  for (const [i, raw] of configs.entries()) {
    const config = sanitize(raw);
    const result = config ? priceConfig(config, { requireArtwork: true }) : null;
    if (!config || !result?.ok) {
      const errors = result && !result.ok ? result.errors : ["Invalid item."];
      return Response.json({ errors: errors.map((e) => `Item ${i + 1}: ${e}`) }, { status: 400 });
    }
    priced.push({ config, quote: result.quote });
  }

  const provider = activeProvider();
  const items = buildItems(priced);
  const order: Order = {
    id: newOrderId(),
    createdAt: new Date().toISOString(),
    provider,
    status: "pending",
    items,
    subtotal: items.reduce((s, it) => s + it.quote.total, 0),
  };

  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? new URL(request.url).origin;

  try {
    await saveOrder(order);
    const { url, externalId } = await createCheckout(provider, { order, origin });
    if (externalId) await saveOrder({ ...order, externalId });
    return Response.json({ url });
  } catch (err) {
    console.error("[checkout]", err);
    return Response.json(
      { error: "We couldn't start checkout. Please try again or contact us." },
      { status: 502 },
    );
  }
}

/** Keeps only known fields with the right types. */
function sanitize(raw: unknown): PrintConfig | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  if (!Array.isArray(r.placements) || typeof r.quantities !== "object" || r.quantities === null) return null;

  const quantities: Record<string, number> = {};
  for (const [k, v] of Object.entries(r.quantities as Record<string, unknown>)) {
    if (typeof v === "number") quantities[k] = v;
  }

  return {
    productId: str(r.productId),
    materialId: str(r.materialId),
    colorId: str(r.colorId),
    methodId: str(r.methodId),
    notes: str(r.notes).slice(0, 1000),
    quantities,
    placements: r.placements.slice(0, 10).map((p) => {
      const pr = (p ?? {}) as Record<string, unknown>;
      const file = (v: unknown) => {
        const f = v as Record<string, unknown> | undefined;
        return f && typeof f === "object" ? { url: str(f.url), name: str(f.name).slice(0, 200) } : undefined;
      };
      return {
        placementId: str(pr.placementId),
        artwork: file(pr.artwork),
        original: file(pr.original),
        note: typeof pr.note === "string" ? pr.note.slice(0, 200) : undefined,
      };
    }),
  };
}
