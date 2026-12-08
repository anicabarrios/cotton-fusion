import "server-only";

/**
 * Only used when CHECKOUT_PROVIDER=shopify.
 *
 * Map catalog options to Shopify product variant GIDs
 * (gid://shopify/ProductVariant/123...). Create in Shopify:
 *  - one product per garment, with variants per material / colour / size
 *  - one "Print" product with a variant per method + placement (price = per-unit print price)
 *  - one "Setup fee" product with a variant per method (price = setup fee per placement)
 *
 * Volume discounts must be recreated in Shopify as automatic discounts,
 * otherwise Shopify's total will be higher than the price shown on the site.
 * That is why Stripe is the recommended provider for this site.
 */
export const SHOPIFY_VARIANTS: {
  /** key: `${productId}:${materialId}:${colorId}:${sizeId}` */
  garments: Record<string, string>;
  /** key: `${methodId}:${placementId}` */
  prints: Record<string, string>;
  /** key: methodId */
  setupFees: Record<string, string>;
} = {
  garments: {},
  prints: {},
  setupFees: {},
};
