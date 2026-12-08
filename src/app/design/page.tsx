import type { Metadata } from "next";
import Link from "next/link";
import { GarmentPreview } from "@/components/garment-preview";
import { PRODUCTS, getColor } from "@/lib/catalog";

export const metadata: Metadata = { title: "Start designing" };

export default function DesignIndexPage() {
  return (
    <div className="container-page py-10 md:py-16">
      <p className="eyebrow mb-3">Step 1</p>
      <h1 className="mb-8 text-4xl sm:text-5xl">What would you like to print on?</h1>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {PRODUCTS.map((p) => (
          <li key={p.id}>
            <Link
              href={`/design/${p.id}`}
              className="card flex h-full flex-col items-center border border-transparent p-4 text-center transition-colors hover:border-forest"
            >
              <GarmentPreview
                productId={p.id}
                colorHex={getColor(p.colors[0])!.hex}
                className="h-28 w-28 sm:h-36 sm:w-36"
                title={p.name}
              />
              <span className="font-display mt-2 text-xl">{p.name}</span>
              <span className="text-xs text-ink-muted">{p.tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
