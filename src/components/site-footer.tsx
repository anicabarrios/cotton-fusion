import Link from "next/link";
import { Logo } from "./logo";
import { PRODUCTS } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-inverse pb-[env(safe-area-inset-bottom)] text-card/80">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <Logo inverse />
          <p className="max-w-xs text-sm leading-relaxed">{SITE.description}</p>
        </div>
        <div>
          <h2 className="eyebrow mb-4 !font-sans !text-forest-light">Products</h2>
          <ul className="space-y-2 text-sm">
            {PRODUCTS.map((p) => (
              <li key={p.id}>
                <Link href={`/design/${p.id}`} className="hover:text-card">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="eyebrow mb-4 !font-sans !text-forest-light">Help</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/#how-it-works" className="hover:text-card">How it works</Link></li>
            <li><Link href="/#pricing" className="hover:text-card">Pricing</Link></li>
            <li><Link href="/#faq" className="hover:text-card">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="eyebrow mb-4 !font-sans !text-forest-light">Contact</h2>
          <ul className="space-y-2 text-sm">
            <li><a href={`mailto:${SITE.email}`} className="hover:text-card">{SITE.email}</a></li>
            <li>{SITE.location}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-card/10">
        <p className="container-page py-6 text-xs text-card/50">
          © <CopyrightYear /> {SITE.name}. Secure payments by Stripe.
        </p>
      </div>
    </footer>
  );
}

/** Cached so the footer stays part of the static shell (Cache Components). */
async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}
