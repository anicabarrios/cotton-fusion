import Link from "next/link";

/** The wordmark as a woven garment label with a brass running stitch. */
export function Logo({ inverse = false, size = "md" }: { inverse?: boolean; size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <Link
      href="/"
      aria-label="CottonFusion home"
      className={`group relative inline-flex items-center rounded-[2px] ${big ? "px-6 py-3.5" : "px-3.5 py-[7px]"} ${
        inverse ? "bg-page text-forest-deep" : "bg-forest text-page"
      }`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute rounded-[1px] border border-dashed ${big ? "inset-1.5" : "inset-[3px]"} ${
          inverse ? "border-brass/80" : "border-brass-light/70"
        }`}
      />
      <span className={`font-display leading-none tracking-[0.01em] ${big ? "text-3xl" : "text-[17px]"}`}>
        Cotton<span className="italic">Fusion</span>
      </span>
    </Link>
  );
}
