import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <div className="container-page py-10 md:py-16">
      <h1 className="mb-10 text-5xl sm:text-6xl">Your cart</h1>
      <CartView />
    </div>
  );
}
