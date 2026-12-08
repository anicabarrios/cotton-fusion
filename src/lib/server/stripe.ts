import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Created lazily so `next build` works without keys. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set.");
  client ??= new Stripe(key, { appInfo: { name: "CottonFusion" } });
  return client;
}

export const stripeConfigured = () => !!process.env.STRIPE_SECRET_KEY;
