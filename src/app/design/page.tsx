import type { Metadata } from "next";
import Link from "next/link";
import { GarmentPreview } from "@/components/garment-preview";
import { PRODUCTS, getColor } from "@/lib/catalog";

export const metadata: Metadata = { title: "Start designing" };

export default function DesignIndexPage() {
  return (
    <div className="container-page py-10 md:py-16">
      <h1 className="mb-10 max-w-2xl text-5xl sm:text-6xl">What would you like printed?</h1>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            <Link
              href={`/design/${p.id}`}
              className="group flex h-full flex-col"
            >
              <span className="panel flex aspect-square items-center justify-center bg-sunk p-4 transition-colors group-hover:bg-forest-tint">
                <GarmentPreview
                  productId={p.id}
                  colorHex={getColor(p.colors[0])!.hex}
                  demo
                  className="w-full transition-transform duration-500 group-hover:-translate-y-1"
                  title={p.name}
                />
              </span>
              <span className="mt-3 font-semibold">{p.name}</span>
              <span className="text-sm text-ink-muted">{p.tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
