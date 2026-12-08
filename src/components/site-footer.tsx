import Link from "next/link";
import { Logo } from "./logo";
import { PRODUCTS } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="weave mt-28 bg-inverse pb-[env(safe-area-inset-bottom)] text-page/75">
      <div className="container-page grid gap-12 pb-12 pt-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-5">
          <Logo inverse />
          <p className="max-w-xs text-[15px] leading-relaxed">{SITE.description}</p>
        </div>
        <FooterList title="Shop" links={PRODUCTS.map((p) => ({ href: `/design/${p.id}`, label: p.name }))} />
        <FooterList
          title="Help"
          links={[
            { href: "/#how-it-works", label: "How it works" },
            { href: "/#pricing", label: "Pricing" },
            { href: "/#faq", label: "FAQ" },
          ]}
        />
        <div>
          <h2 className="mb-4 font-sans text-[15px] font-semibold tracking-normal text-page">Contact</h2>
          <ul className="space-y-2.5 text-[15px]">
            <li>
              <a href={`mailto:${SITE.email}`} className="hover:text-page">
                {SITE.email}
              </a>
            </li>
            <li>{SITE.location}</li>
          </ul>
        </div>
      </div>
      <div className="container-page">
        <div className="stitch opacity-60" aria-hidden />
        <p className="py-6 text-sm text-page/50">
          © <CopyrightYear /> {SITE.name}. Payments are processed securely by Stripe.
        </p>
      </div>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 font-sans text-[15px] font-semibold tracking-normal text-page">{title}</h2>
      <ul className="space-y-2.5 text-[15px]">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-page">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cached so the footer stays part of the static shell (Cache Components). */
async function CopyrightYear() {
  "use cache";
  return new Date().getFullYear();
}
