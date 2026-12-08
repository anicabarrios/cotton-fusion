/**
 * Validates and prices a print configuration.
 * Runs in the browser (live price) and on the server (before checkout).
 * The server never trusts a price sent by the browser; it always calls this again.
 */
import {
  MAX_QUANTITY_PER_ITEM,
  getColor,
  getMaterial,
  getMethod,
  getPlacement,
  getProduct,
  methodsFor,
  placementsFor,
  volumeDiscountFor,
} from "./catalog";

export interface Artwork {
  url: string;
  name: string;
}

export interface PlacementChoice {
  placementId: string;
  /** Preview image shown on the garment (PNG/JPG/WEBP/PDF). */
  artwork?: Artwork;
  /** Optional full-quality original design file (AI, PSD, EPS, SVG, TIFF, PDF, ZIP). */
  original?: Artwork;
  /** Where to print, for placements the customer describes ("Somewhere else"). */
  note?: string;
}

export const MAX_PLACEMENT_NOTE = 120;

export interface PrintConfig {
  productId: string;
  materialId: string;
  colorId: string;
  methodId: string;
  placements: PlacementChoice[];
  /** size id -> quantity */
  quantities: Record<string, number>;
  notes?: string;
}

export interface Quote {
  quantity: number;
  garments: number;
  prints: number;
  discountRate: number;
  discount: number;
  setupFees: number;
  setupFeeLabel?: string;
  total: number;
  /** Average price per unit including prints, after discount, before setup fees. */
  perUnit: number;
}

export type PriceResult =
  | { ok: true; quote: Quote; warnings: string[] }
  | { ok: false; errors: string[]; quote?: Quote };

export const MAX_NOTES_LENGTH = 500;

const LOCAL_FILE = {
  artwork: /^\/api\/artwork\/[a-f0-9]{24}\.(png|jpg|webp|pdf)$/,
  original: /^\/api\/original\/[a-f0-9]{24}\.(ai|psd|eps|svg|tif|pdf|zip)$/,
};

/** Files must come from our own upload endpoint or a configured blob host. */
export function isAllowedArtworkUrl(url: string, kind: "artwork" | "original" = "artwork"): boolean {
  if (LOCAL_FILE[kind].test(url)) return true;
  const blobHost = process.env.NEXT_PUBLIC_ARTWORK_HOST;
  if (!blobHost) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.host === blobHost;
  } catch {
    return false;
  }
}

export function totalQuantity(quantities: Record<string, number>): number {
  return Object.values(quantities).reduce((sum, q) => sum + (Number.isFinite(q) ? q : 0), 0);
}

export function priceConfig(
  config: PrintConfig,
  options: { requireArtwork?: boolean } = {},
): PriceResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const product = getProduct(config.productId);
  if (!product) return { ok: false, errors: ["Unknown product."] };

  const material = getMaterial(config.materialId);
  if (!material || !product.materials.includes(material.id)) {
    return { ok: false, errors: ["Please choose a material."] };
  }

  const color = getColor(config.colorId);
  if (!color || !product.colors.includes(color.id)) errors.push("Please choose a colour.");

  const method = getMethod(config.methodId);
  if (!method || !methodsFor(product, material.id).some((m) => m.id === method.id)) {
    return { ok: false, errors: [...errors, `That print method isn't available on ${material.name}.`] };
  }

  // Placements
  const allowed = placementsFor(product, method.id);
  const seen = new Set<string>();
  for (const choice of config.placements) {
    const placement = allowed.find((p) => p.id === choice.placementId);
    if (!placement) {
      errors.push("One of the print placements isn't available for this method.");
      continue;
    }
    if (seen.has(placement.id)) errors.push(`${placement.name} is selected twice.`);
    seen.add(placement.id);

    if (placement.needsNote) {
      const note = (choice.note ?? "").trim();
      if (note.length < 3) errors.push(`Tell us where to print "${placement.name}".`);
      else if (note.length > MAX_PLACEMENT_NOTE) errors.push(`Keep the description under ${MAX_PLACEMENT_NOTE} characters.`);
    }
    if (choice.artwork && !isAllowedArtworkUrl(choice.artwork.url)) {
      errors.push(`Artwork for ${placement.name} is invalid.`);
    }
    if (choice.original && !isAllowedArtworkUrl(choice.original.url, "original")) {
      errors.push(`Original file for ${placement.name} is invalid.`);
    }
    // Either a preview image or an original file is enough to print.
    if (!choice.artwork && !choice.original && options.requireArtwork) {
      errors.push(`Upload your design for ${placement.name}.`);
    }
  }
  if (config.placements.length === 0) errors.push("Choose at least one print placement.");

  // Quantities
  let garments = 0;
  for (const [sizeId, qty] of Object.entries(config.quantities)) {
    const size = product.sizes.find((s) => s.id === sizeId);
    if (!size) {
      errors.push(`Unknown size "${sizeId}".`);
      continue;
    }
    if (!Number.isInteger(qty) || qty < 0) {
      errors.push(`Quantity for ${size.label} must be a whole number.`);
      continue;
    }
    garments += qty * (product.basePrice + material.upcharge + size.upcharge);
  }

  const quantity = totalQuantity(config.quantities);
  const unitWord = product.unit === "yard" ? "yards" : "pieces";
  if (quantity < 1) errors.push(`Add at least one ${product.unit === "yard" ? "yard" : "size"}.`);
  if (quantity > MAX_QUANTITY_PER_ITEM) {
    errors.push(`For more than ${MAX_QUANTITY_PER_ITEM} ${unitWord}, please contact us for a quote.`);
  }
  if (quantity > 0 && quantity < method.minQuantity) {
    errors.push(`${method.name} starts at ${method.minQuantity} ${unitWord}.`);
  }

  if ((config.notes ?? "").length > MAX_NOTES_LENGTH) {
    errors.push(`Notes can be up to ${MAX_NOTES_LENGTH} characters.`);
  }

  if (color?.dark && method.id === "dtg") {
    warnings.push("Dark garments get a white underbase so colours stay bright.");
  }

  // Price (computed even when invalid, so the UI can still show an estimate)
  const placementCount = seen.size;
  const printPerUnit = [...seen].reduce(
    (sum, id) => sum + (method.placementPrice[id as keyof typeof method.placementPrice] ?? 0),
    0,
  );
  const prints = printPerUnit * quantity;
  const discountRate = volumeDiscountFor(quantity);
  const discount = Math.round((garments + prints) * discountRate);
  const setupFees = method.setupFeePerPlacement * placementCount;
  const merchandise = garments + prints - discount;
  const quote: Quote = {
    quantity,
    garments,
    prints,
    discountRate,
    discount,
    setupFees,
    setupFeeLabel: method.setupFeeLabel,
    total: merchandise + setupFees,
    perUnit: quantity > 0 ? Math.round(merchandise / quantity) : 0,
  };

  return errors.length ? { ok: false, errors, quote } : { ok: true, quote, warnings };
}

/** Short human-readable description, used in the cart and checkout line items. */
export function describeConfig(config: PrintConfig): { title: string; details: string } {
  const product = getProduct(config.productId);
  const material = getMaterial(config.materialId);
  const method = getMethod(config.methodId);
  const color = getColor(config.colorId);
  const sizes = Object.entries(config.quantities)
    .filter(([, q]) => q > 0)
    .map(([s, q]) => (product?.unit === "yard" ? `${q} yd` : `${s}×${q}`))
    .join(", ");
  const placementNames = config.placements
    .map((p) => {
      const name = getPlacement(p.placementId)?.name ?? p.placementId;
      return p.note ? `${name} (${p.note.trim().slice(0, 40)})` : name;
    })
    .join(", ");
  const originals = config.placements.filter((p) => p.original).length;
  return {
    title: `Custom ${product?.name ?? "item"}${product?.unit === "piece" && color ? ` · ${color.name}` : ""}`,
    details: [
      material?.name,
      method ? `${method.short}: ${placementNames}` : undefined,
      sizes,
      originals ? `${originals} original file${originals === 1 ? "" : "s"}` : undefined,
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
