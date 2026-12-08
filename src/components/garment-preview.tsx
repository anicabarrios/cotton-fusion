import { useId } from "react";
import { getPlacement, type PlacementId, type ProductId } from "@/lib/catalog";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Shape {
  body: string;
  /** Openings / insides (neck, hood), drawn darker. */
  inner?: string[];
  /** Ribbed or folded bands (collar, cuffs, waistband), drawn as thick soft strokes. */
  ribs?: string[];
  seams?: string[];
  stitches?: string[];
  folds?: { d: string; light?: boolean; w?: number }[];
  cords?: string[];
  shadowY: number;
}

const FRONT: Record<ProductId, Shape> = {
  tee: {
    body: "M72 26 C79 25 84 22 87 18 C93 25 107 25 113 18 C116 22 121 25 128 26 L156 37 C163 40 167 45 169 51 L180 78 C171 84 162 87 152 88 L146 74 C145 100 146 140 148 178 C120 183 80 183 52 178 C54 140 55 100 54 74 L48 88 C38 87 29 84 20 78 L31 51 C33 45 37 40 44 37 Z",
    inner: ["M87 18 C93 25 107 25 113 18 C107 21.5 93 21.5 87 18 Z"],
    ribs: ["M85.8 18.6 C92 27.8 108 27.8 114.2 18.6"],
    seams: ["M54 74 C55 60 52 47 45.5 38", "M146 74 C145 60 148 47 154.5 38"],
    stitches: ["M22.5 74.5 C31 80 40 83 49.5 84", "M177.5 74.5 C169 80 160 83 150.5 84", "M53 172.5 C80 177 120 177 147 172.5"],
    folds: [
      { d: "M65 96 C71 120 66 150 70 177" },
      { d: "M136 100 C130 125 134 150 131 177" },
      { d: "M102 34 C98 80 104 130 100 172", light: true, w: 16 },
      { d: "M38 48 C43 60 46 72 47 84", w: 5 },
      { d: "M162 48 C157 60 154 72 153 84", w: 5 },
    ],
    shadowY: 186,
  },
  hoodie: {
    body: "M64 46 C62 30 74 12 100 12 C126 12 138 30 136 46 L156 54 C162 57 166 63 168 70 L184 140 C178 145 170 147 162 147 L148 98 C148 128 148 156 149 184 C120 189 80 189 51 184 C52 156 52 128 52 98 L38 147 C30 147 22 145 16 140 L32 70 C34 63 38 57 44 54 Z",
    inner: ["M78 47 C77 31 88 22 100 22 C112 22 123 31 122 47 C114 55 86 55 78 47 Z"],
    ribs: ["M17 134.5 C24 139.5 31 141.5 39 141.5", "M183 134.5 C176 139.5 169 141.5 161 141.5", "M51.5 178 C80 182.5 120 182.5 148.5 178"],
    seams: [
      "M52 98 C54 80 52 64 45 55",
      "M148 98 C146 80 148 64 155 55",
      "M68 136 L132 136 L139 170 L61 170 Z",
      "M100 54 L100 136",
    ],
    stitches: ["M70.5 138.5 L129.5 138.5", "M77 47.5 C85 57 115 57 123 47.5"],
    folds: [
      { d: "M64 104 C69 126 65 154 68 184" },
      { d: "M136 106 C131 130 135 156 132 184" },
      { d: "M84 30 C80 40 80 48 84 56", light: true, w: 6 },
      { d: "M100 60 C98 90 102 120 100 134", light: true, w: 18 },
      { d: "M40 78 C34 100 30 120 26 138", w: 6 },
      { d: "M160 78 C166 100 170 120 174 138", w: 6 },
    ],
    cords: ["M93 53 C92.5 64 91.5 74 90.5 86", "M107 53 C107.5 64 108.5 74 109.5 86"],
    shadowY: 192,
  },
  crewneck: {
    body: "M68 30 C77 28 84 24 87 20 C93 28 107 28 113 20 C116 24 123 28 132 30 L156 40 C162 43 166 49 168 56 L184 140 C178 145 170 147 162 147 L148 96 C148 126 148 152 149 176 C120 181 80 181 51 176 C52 152 52 126 52 96 L38 147 C30 147 22 145 16 140 L32 56 C34 49 38 43 44 40 Z",
    inner: ["M87 20 C93 28 107 28 113 20 C107 23.5 93 23.5 87 20 Z"],
    ribs: [
      "M85.5 20.8 C92 31.5 108 31.5 114.5 20.8",
      "M17 134.5 C24 139.5 31 141.5 39 141.5",
      "M183 134.5 C176 139.5 169 141.5 161 141.5",
      "M51.5 170.5 C80 175 120 175 148.5 170.5",
    ],
    seams: ["M52 96 C54 76 51 58 44.5 41", "M148 96 C146 76 149 58 155.5 41"],
    folds: [
      { d: "M64 100 C69 124 65 150 68 176" },
      { d: "M136 102 C131 126 135 150 132 176" },
      { d: "M100 38 C98 80 102 120 100 166", light: true, w: 18 },
      { d: "M40 70 C34 95 30 118 26 136", w: 6 },
      { d: "M160 70 C166 95 170 118 174 136", w: 6 },
    ],
    shadowY: 186,
  },
  joggers: {
    body: "M62 16 L138 16 C140 40 142 70 144 100 L150 176 C140 180 122 181 110 178 L102 84 C101 80 99 80 98 84 L90 178 C78 181 60 180 50 176 L56 100 C58 70 60 40 62 16 Z",
    ribs: ["M61.8 22 L138.2 22", "M51 170.5 C61 173.5 77 174.5 89.5 172.5", "M110.5 172.5 C123 174.5 139 173.5 149 170.5"],
    seams: ["M64 34 C70 44 72 54 71 64", "M136 34 C130 44 128 54 129 64", "M100 28 L100 78"],
    stitches: ["M61.5 28.5 L138.5 28.5"],
    folds: [
      { d: "M72 70 C76 100 72 140 74 176", light: true, w: 12 },
      { d: "M128 70 C124 100 128 140 126 176", light: true, w: 12 },
      { d: "M95 90 C93 120 92 150 91 176", w: 6 },
      { d: "M105 90 C107 120 108 150 109 176", w: 6 },
    ],
    cords: ["M97 28 C96 37 94 43 92 50", "M103 28 C104 37 106 43 108 50"],
    shadowY: 186,
  },
  fabric: {
    body: "M20 42 C60 30 140 52 180 36 L180 150 C150 168 122 150 100 160 C78 172 50 154 20 168 Z",
    folds: [
      { d: "M58 38 C62 80 56 120 60 162", w: 14 },
      { d: "M98 44 C102 90 96 120 100 160", light: true, w: 18 },
      { d: "M140 46 C136 90 142 120 138 158", w: 14 },
    ],
    stitches: ["M20 48 C60 36 140 58 180 42"],
    shadowY: 172,
  },
};

/** Back views reuse the front silhouette (garments are symmetric) with back-side details. */
const BACK: Partial<Record<ProductId, Shape>> = {
  tee: {
    ...FRONT.tee,
    inner: undefined,
    ribs: ["M86 18.6 C92 21.8 108 21.8 114 18.6"],
    folds: FRONT.tee.folds?.filter((f) => !f.light),
  },
  crewneck: {
    ...FRONT.crewneck,
    inner: undefined,
    ribs: ["M85.5 20.8 C92 24.5 108 24.5 114.5 20.8", ...FRONT.crewneck.ribs!.slice(1)],
  },
  hoodie: {
    ...FRONT.hoodie,
    inner: undefined,
    cords: undefined,
    seams: ["M52 98 C54 80 52 64 45 55", "M148 98 C146 80 148 64 155 55", "M100 12 C100 26 100 40 100 54"],
    stitches: ["M64 46 C80 57 120 57 136 46"],
    folds: [
      { d: "M84 18 C78 30 78 42 84 52", light: true, w: 8 },
      { d: "M116 18 C122 30 122 42 116 52", w: 8 },
      ...FRONT.hoodie.folds!.filter((f) => !f.light),
    ],
  },
  joggers: {
    ...FRONT.joggers,
    cords: undefined,
    seams: ["M100 22 L100 82", "M70 38 L90 38 L89 56 L71 56 Z", "M110 38 L130 38 L129 56 L111 56 Z"],
  },
};

/**
 * Print areas. Front view: the wearer's left is on the viewer's right.
 * Back view: the wearer's left is on the viewer's left.
 */
const BOXES: Record<ProductId, Partial<Record<PlacementId, Box>>> = {
  tee: {
    front: { x: 74, y: 60, w: 52, h: 60 },
    "left-chest": { x: 113, y: 46, w: 17, h: 17 },
    "right-chest": { x: 70, y: 46, w: 17, h: 17 },
    "left-sleeve": { x: 153, y: 50, w: 13, h: 13 },
    "right-sleeve": { x: 34, y: 50, w: 13, h: 13 },
    back: { x: 74, y: 50, w: 52, h: 66 },
    "back-neck": { x: 92, y: 28, w: 16, h: 10 },
  },
  hoodie: {
    front: { x: 76, y: 66, w: 48, h: 50 },
    "left-chest": { x: 112, y: 64, w: 15, h: 15 },
    "right-chest": { x: 73, y: 64, w: 15, h: 15 },
    "left-sleeve": { x: 158, y: 86, w: 12, h: 26 },
    "right-sleeve": { x: 30, y: 86, w: 12, h: 26 },
    back: { x: 72, y: 66, w: 56, h: 66 },
    hood: { x: 88, y: 20, w: 24, h: 22 },
  },
  crewneck: {
    front: { x: 74, y: 52, w: 52, h: 60 },
    "left-chest": { x: 113, y: 44, w: 16, h: 16 },
    "right-chest": { x: 71, y: 44, w: 16, h: 16 },
    "left-sleeve": { x: 158, y: 84, w: 12, h: 26 },
    "right-sleeve": { x: 30, y: 84, w: 12, h: 26 },
    back: { x: 74, y: 46, w: 52, h: 66 },
    "back-neck": { x: 92, y: 30, w: 16, h: 10 },
  },
  joggers: {
    "left-leg": { x: 116, y: 104, w: 18, h: 42 },
    "right-leg": { x: 66, y: 104, w: 18, h: 42 },
    "left-leg-back": { x: 66, y: 104, w: 18, h: 42 },
    "right-leg-back": { x: 116, y: 104, w: 18, h: 42 },
  },
  fabric: {
    "all-over": { x: 20, y: 30, w: 160, h: 142 },
  },
};

/** True when the product has a drawn back view. */
export const hasBackView = (productId: ProductId) => productId in BACK;

export interface PreviewPrint {
  placementId: string;
  imageUrl?: string;
}

interface Props {
  productId: ProductId;
  colorHex: string;
  prints?: PreviewPrint[];
  /** Shows a sample "sunset" print when there is no artwork (marketing use). */
  demo?: boolean;
  className?: string;
  title?: string;
  view?: "front" | "back";
}

const isImage = (url?: string) => !!url && !/\.pdf($|\?)/i.test(url);

function isDark(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
}

export function GarmentPreview({ productId, colorHex, prints = [], demo, className, title, view = "front" }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const isBack = view === "back" && !!BACK[productId];
  const shape = isBack ? BACK[productId]! : FRONT[productId];
  const boxes = BOXES[productId];
  const dark = isDark(colorHex);
  const line = dark ? "rgba(0,0,0,0.35)" : "rgba(20,35,28,0.22)";
  const stitch = dark ? "rgba(255,255,255,0.22)" : "rgba(20,35,28,0.32)";
  const sampleInk = dark ? "#D9BF8C" : "#264F3F";

  // Only prints that sit on the side being shown ("Somewhere else" is never drawn).
  const visible = prints.filter((p) => getPlacement(p.placementId)?.view === (isBack ? "back" : "front"));
  const fabricArt = productId === "fabric" ? visible.find((p) => isImage(p.imageUrl))?.imageUrl : undefined;
  const showDemo = demo && prints.length === 0 && !isBack;

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title ?? "Garment preview"}>
      <defs>
        <clipPath id={id("clip")}>
          <path d={shape.body} />
        </clipPath>
        <linearGradient id={id("shade")} x1="0" x2="1" y1="0" y2="0.25">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.28 : 0.14} />
        </linearGradient>
        <linearGradient id={id("drop")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0.55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity={dark ? 0.22 : 0.08} />
        </linearGradient>
        <filter id={id("soft")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={id("shadow")} x="-20%" y="-200%" width="140%" height="500%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={id("grain")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.5" />
          </feComponentTransfer>
        </filter>
        {(fabricArt || (showDemo && productId === "fabric")) && (
          <pattern id={id("repeat")} width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
            {fabricArt ? (
              <image href={fabricArt} width="30" height="30" preserveAspectRatio="xMidYMid slice" />
            ) : (
              <SunsetMark x={8} y={8} size={14} ink="#264F3F" uid={`${uid}p`} />
            )}
          </pattern>
        )}
      </defs>

      {/* floor shadow */}
      <ellipse cx="100" cy={shape.shadowY} rx="64" ry="5" fill="#14231C" opacity="0.18" filter={`url(#${id("shadow")})`} />

      <path d={shape.body} fill={colorHex} />

      <g clipPath={`url(#${id("clip")})`}>
        {(fabricArt || (showDemo && productId === "fabric")) && (
          <rect x="0" y="0" width="200" height="200" fill={`url(#${id("repeat")})`} />
        )}
        <rect x="0" y="0" width="200" height="200" fill={`url(#${id("shade")})`} />
        <rect x="0" y="0" width="200" height="200" fill={`url(#${id("drop")})`} />
        <g filter={`url(#${id("soft")})`} fill="none" strokeLinecap="round">
          {shape.folds?.map((f) => (
            <path
              key={f.d}
              d={f.d}
              stroke={f.light ? "#fff" : "#000"}
              strokeOpacity={f.light ? (dark ? 0.07 : 0.22) : dark ? 0.28 : 0.1}
              strokeWidth={f.w ?? 8}
            />
          ))}
        </g>
        <rect
          x="0"
          y="0"
          width="200"
          height="200"
          filter={`url(#${id("grain")})`}
          opacity={dark ? 0.35 : 0.22}
          style={{ mixBlendMode: "multiply" }}
        />
      </g>

      {shape.inner?.map((d) => (
        <path key={d} d={d} fill="#000" fillOpacity={dark ? 0.38 : 0.2} />
      ))}
      {shape.ribs?.map((d) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={d} stroke={colorHex} strokeWidth="5" />
          <path d={d} stroke="#000" strokeOpacity={dark ? 0.18 : 0.07} strokeWidth="5" />
          <path d={d} stroke={stitch} strokeWidth="5" strokeDasharray="0.5 1.3" strokeOpacity="0.55" />
        </g>
      ))}
      {shape.seams?.map((d) => (
        <path key={d} d={d} fill="none" stroke={line} strokeWidth="0.8" />
      ))}
      {shape.stitches?.map((d) => (
        <path key={d} d={d} fill="none" stroke={stitch} strokeWidth="0.6" strokeDasharray="1.6 1.3" />
      ))}
      {shape.cords?.map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#F6F5EF" strokeOpacity="0.9" strokeWidth="1.8" strokeLinecap="round" />
          <path d={d} fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="1.8" strokeDasharray="1 2" />
        </g>
      ))}
      <path d={shape.body} fill="none" stroke={line} strokeWidth="0.9" strokeLinejoin="round" />

      {/* prints */}
      {productId !== "fabric" &&
        visible.map((p) => {
          const box = boxes[p.placementId as PlacementId];
          if (!box) return null;
          return isImage(p.imageUrl) ? (
            <image
              key={p.placementId}
              href={p.imageUrl}
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              preserveAspectRatio="xMidYMid meet"
              opacity="0.96"
              style={dark ? undefined : { mixBlendMode: "multiply" }}
            />
          ) : (
            <rect
              key={p.placementId}
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="1.5"
              fill={dark ? "rgba(255,255,255,0.06)" : "rgba(38,79,63,0.05)"}
              stroke="#B5904F"
              strokeWidth="0.9"
              strokeDasharray="2.5 2"
            />
          );
        })}

      {showDemo && productId !== "fabric" && (
        <DemoPrint productId={productId} ink={sampleInk} uid={uid} />
      )}
    </svg>
  );
}

function DemoPrint({ productId, ink, uid }: { productId: ProductId; ink: string; uid: string }) {
  if (productId === "joggers") return <SunsetMark x={117} y={108} size={16} ink={ink} uid={uid} />;
  if (productId === "hoodie") return <SunsetMark x={84} y={70} size={32} ink={ink} uid={uid} />;
  const box = BOXES[productId].front!;
  const size = 38;
  return <SunsetMark x={box.x + (box.w - size) / 2} y={box.y + 6} size={size} ink={ink} uid={uid} />;
}

/** A sample print: a striped sunset in a circle. */
function SunsetMark({ x, y, size, ink, uid }: { x: number; y: number; size: number; ink: string; uid: string }) {
  const r = size / 2;
  const cx = x + r;
  const cy = y + r;
  const clip = `sun-${uid}-${Math.round(x)}-${Math.round(y)}`;
  // Solid sun on top, then bands that get thinner and further apart (classic sunset)
  const rects = [<rect key="sun" x={x} y={y} width={size} height={size * 0.5} />];
  let top = y + size * 0.5;
  for (const [h, gap] of [
    [0.13, 0.06],
    [0.09, 0.07],
    [0.06, 0.08],
    [0.035, 0.09],
  ]) {
    top += size * gap;
    rects.push(<rect key={top} x={x} y={top} width={size} height={size * h} />);
    top += size * h;
  }
  return (
    <g>
      <clipPath id={clip}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <g clipPath={`url(#${clip})`} fill={ink} opacity="0.92">
        {rects}
      </g>
      <circle cx={cx} cy={cy} r={r + size * 0.08} fill="none" stroke={ink} strokeOpacity="0.92" strokeWidth={size * 0.035} />
    </g>
  );
}
