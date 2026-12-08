interface Props {
  price: string;
  note?: string;
  /** Resting angle in degrees. */
  angle?: number;
  swing?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/** A paper hang tag on a string, used for prices. */
export function HangTag({ price, note, angle = -6, swing = false, size = "md", className = "" }: Props) {
  const sm = size === "sm";
  return (
    <div
      className={`pointer-events-none flex flex-col items-center ${swing ? "animate-tag-swing" : ""} ${className}`}
      style={{ transform: swing ? undefined : `rotate(${angle}deg)`, transformOrigin: "50% 0", ["--tag-rest" as string]: `${angle}deg` }}
    >
      <svg width="2" height={sm ? 16 : 34} aria-hidden className="block">
        <line x1="1" y1="0" x2="1" y2={sm ? 16 : 34} stroke="#B5904F" strokeWidth="1.2" />
      </svg>
      <div
        className={`relative bg-card text-center shadow-[0_10px_24px_-12px_rgba(20,35,28,0.45)] ${sm ? "min-w-[68px] px-2.5 pb-2.5 pt-5" : "min-w-[104px] px-4 pb-4 pt-7"} whitespace-nowrap`}
        style={{ clipPath: "polygon(22% 0, 78% 0, 100% 16%, 100% 100%, 0 100%, 0 16%)" }}
      >
        <span
          aria-hidden
          className={`absolute left-1/2 -translate-x-1/2 rounded-full bg-sunk ring-1 ring-brass/70 ${sm ? "top-1.5 size-2" : "top-2.5 size-2.5"}`}
        />
        {note && <span className={`block leading-tight text-ink-muted ${sm ? "text-[10px]" : "text-[11px]"}`}>{note}</span>}
        <span className={`font-display block leading-none text-ink ${sm ? "mt-0.5 text-lg" : "mt-1 text-[28px]"}`}>{price}</span>
      </div>
    </div>
  );
}
