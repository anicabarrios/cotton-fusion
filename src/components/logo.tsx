import Link from "next/link";

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="CottonFusion home"
      className="inline-flex items-center text-[15px] font-medium tracking-[0.2em]"
    >
      <span className={inverse ? "text-card" : "text-ink"}>COTTON</span>
      <span className={inverse ? "text-forest-light" : "text-forest"}>FUSION</span>
    </Link>
  );
}
