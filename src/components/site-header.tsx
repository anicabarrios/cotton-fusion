"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { NAV } from "@/lib/site";
import { useCart } from "@/lib/cart";

export function SiteHeader() {
  const pathname = usePathname();
  const count = useCart().length;
  // The menu remembers the page it was opened on, so it closes by itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean | ((v: boolean) => boolean)) =>
    setOpenOn((prev) => {
      const next = typeof value === "function" ? value(prev === pathname) : value;
      return next ? pathname : null;
    });

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-page/90 pt-[env(safe-area-inset-top)] backdrop-blur supports-[backdrop-filter]:bg-page/80">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="text-[15px] text-ink/75 transition-colors hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/design" className="btn btn-primary mr-1 hidden min-h-10 px-5 text-sm md:inline-flex">
            Design yours
          </Link>
          <Link
            href="/cart"
            className="relative inline-flex size-11 items-center justify-center rounded-full hover:bg-sunk"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <BagIcon />
            {count > 0 && (
              <span className="absolute right-1 top-1 grid min-w-5 place-items-center rounded-full bg-brass px-1 text-[11px] font-semibold leading-5 text-ink">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-sunk md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Mobile" className="border-t border-line bg-page md:hidden">
          <ul className="container-page flex flex-col py-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="font-display flex min-h-14 items-center border-b border-line/60 text-2xl"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="py-4">
              <Link href="/design" onClick={() => setOpen(false)} className="btn btn-primary w-full">
                Design yours
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

function BagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}
