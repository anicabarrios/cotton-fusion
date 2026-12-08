import type Stripe from "stripe";
import { getStripe } from "@/lib/server/stripe";
import { markOrderPaid } from "@/lib/server/orders";

/**
 * Stripe → this endpoint after payment. The webhook, not the success page,
 * is the source of truth that an order was paid.
 * Dashboard: Developers → Webhooks → add https://YOUR-DOMAIN/api/webhooks/stripe
 * Events: checkout.session.completed, checkout.session.async_payment_succeeded
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) return new Response("Webhook not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = await getStripe().webhooks.constructEventAsync(await request.text(), signature, secret);
  } catch (err) {
    console.error("[stripe webhook] bad signature", err);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const orderId = session.client_reference_id ?? session.metadata?.order_id;
    if (orderId && session.payment_status === "paid") {
      const order = await markOrderPaid(orderId, {
        customerEmail: session.customer_details?.email ?? undefined,
        amountPaid: session.amount_total ?? undefined,
        externalId: session.id,
      });
      console.info(`[stripe webhook] order ${orderId} paid`, order ? "" : "(order file not found)");
      // TODO: send confirmation email / notify the print team here.
    }
  }

  return new Response("ok");
}
