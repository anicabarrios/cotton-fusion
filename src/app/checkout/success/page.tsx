import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClearCart } from "@/components/clear-cart";
import { formatPrice } from "@/lib/catalog";
import { getOrder } from "@/lib/server/orders";
import { getStripe, stripeConfigured } from "@/lib/server/stripe";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="container-page max-w-2xl py-16">
      <Suspense fallback={<p className="text-ink-muted">Confirming your order…</p>}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/success">["searchParams"] }) {
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : undefined;
  const orderParam = typeof sp.order === "string" ? sp.order : undefined;

  let orderId: string | undefined;
  let email: string | undefined;
  let amount: number | undefined;
  let paid = false;

  if (sessionId && stripeConfigured()) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      orderId = session.client_reference_id ?? undefined;
      email = session.customer_details?.email ?? undefined;
      amount = session.amount_total ?? undefined;
      paid = session.payment_status === "paid";
    } catch {
      // fall through to the generic message
    }
  } else if (orderParam && /^CF-[A-Z0-9]{10}$/.test(orderParam)) {
    const order = await getOrder(orderParam);
    if (order?.provider === "demo") {
      orderId = order.id;
      amount = order.subtotal;
      paid = true;
    }
  }

  if (!orderId) {
    return (
      <div className="card space-y-4 p-8 text-center">
        <h1 className="text-3xl">We couldn&apos;t find that order</h1>
        <p className="text-ink-muted">If you were charged, you&apos;ll receive an email receipt from Stripe shortly.</p>
        <Link href="/" className="btn btn-secondary">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="card space-y-5 p-8 text-center sm:p-12">
      {paid && <ClearCart />}
      <p className="eyebrow">Order {orderId}</p>
      <h1 className="text-4xl sm:text-5xl">
        {paid ? (
          <>
            Thank you, <em className="text-forest">it&apos;s in the works.</em>
          </>
        ) : (
          "Payment is processing"
        )}
      </h1>
      <p className="text-ink-muted">
        {amount !== undefined && <>Total {formatPrice(amount)}. </>}
        {email ? `A confirmation is on its way to ${email}.` : "We'll email you a confirmation shortly."} We check every
        artwork file by hand and will contact you if anything needs attention.
      </p>
      <Link href="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
