import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Configurator } from "@/components/configurator";
import { PRODUCTS, getProduct } from "@/lib/catalog";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ productId: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/design/[productId]">): Promise<Metadata> {
  const { productId } = await params;
  const product = getProduct(productId);
  return product
    ? { title: `Custom ${product.name}`, description: `${product.tagline}. ${product.description}` }
    : {};
}

/**
 * The page itself never reads `params`. Only <ProductDesigner> does, inside
 * <Suspense>, so every product link shares one instant App Shell
 * (Cache Components + Partial Prefetching).
 */
export default function DesignProductPage({ params }: PageProps<"/design/[productId]">) {
  return (
    <div className="container-page pb-32 pt-6 md:pb-16 md:pt-10">
      <Suspense fallback={<DesignerSkeleton />}>
        <ProductDesigner params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDesigner({ params }: { params: PageProps<"/design/[productId]">["params"] }) {
  const { productId } = await params;
  const product = getProduct(productId);
  if (!product) notFound();

  return (
    <>
      <nav aria-label="Products" className="-mx-5 mb-6 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {PRODUCTS.map((p) => (
            <li key={p.id}>
              <Link
                href={`/design/${p.id}`}
                aria-current={p.id === product.id ? "page" : undefined}
                className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full border border-line px-4 text-sm transition-colors hover:border-ink/30 aria-[current=page]:border-forest aria-[current=page]:bg-forest aria-[current=page]:text-page"
              >
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Configurator key={product.id} productId={product.id} />
    </>
  );
}

/** Same layout as the real page, so nothing jumps when it streams in. */
function DesignerSkeleton() {
  return (
    <div aria-hidden className="animate-pulse">
      <div className="mb-6 flex gap-2">
        {PRODUCTS.map((p) => (
          <span key={p.id} className="h-10 w-24 rounded-full bg-sunk" />
        ))}
      </div>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12">
        <div className="panel aspect-square bg-sunk" />
        <div className="space-y-4">
          <div className="h-12 w-2/3 rounded bg-sunk" />
          <div className="h-5 w-1/2 rounded bg-sunk" />
          <div className="h-24 rounded bg-sunk" />
          <div className="h-24 rounded bg-sunk" />
        </div>
      </div>
    </div>
  );
}
