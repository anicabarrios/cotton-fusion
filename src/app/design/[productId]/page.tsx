import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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

export default async function DesignProductPage({ params }: PageProps<"/design/[productId]">) {
  const { productId } = await params;
  const product = getProduct(productId);
  if (!product) notFound();

  return (
    <div className="container-page pb-32 pt-6 md:pb-16 md:pt-10">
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
    </div>
  );
}
