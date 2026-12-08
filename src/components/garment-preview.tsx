import type { PlacementId, ProductId } from "@/lib/catalog";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Simple flat silhouettes on a 200×200 canvas. */
const SHAPES: Record<ProductId, { body: string; details?: string[] }> = {
  tee: {
    body: "M60 30 L82 21 Q100 34 118 21 L140 30 L174 54 L160 78 L144 70 L144 178 L56 178 L56 70 L40 78 L26 54 Z",
    details: ["M82 21 Q100 40 118 21"],
  },
  hoodie: {
    body: "M64 40 Q66 12 100 12 Q134 12 136 40 L150 46 L176 142 L156 148 L141 94 L141 182 L59 182 L59 94 L44 148 L24 142 L50 46 Z",
    details: ["M80 42 Q100 22 120 42 L114 52 Q100 40 86 52 Z", "M74 132 L126 132 L132 164 L68 164 Z", "M96 52 L94 82", "M104 52 L106 82"],
  },
  crewneck: {
    body: "M62 30 L84 23 Q100 34 116 23 L138 30 L152 40 L176 142 L156 148 L141 92 L141 178 L59 178 L59 92 L44 148 L24 142 L48 40 Z",
    details: ["M84 23 Q100 40 116 23", "M59 170 L141 170"],
  },
  joggers: {
    body: "M64 18 L136 18 L141 100 L148 184 L110 184 L102 82 L98 82 L90 184 L52 184 L59 100 Z",
    details: ["M64 30 L136 30", "M96 30 L94 44", "M104 30 L106 44"],
  },
  fabric: {
    body: "M24 24 L176 24 L176 168 Q150 182 124 168 Q100 156 76 170 Q50 182 24 168 Z",
  },
};

const BOXES: Record<ProductId, Partial<Record<PlacementId, Box>>> = {
  tee: {
    front: { x: 74, y: 62, w: 52, h: 60 },
    back: { x: 74, y: 62, w: 52, h: 60 },
    "left-chest": { x: 112, y: 52, w: 18, h: 18 },
    sleeve: { x: 145, y: 50, w: 14, h: 14 },
  },
  hoodie: {
    front: { x: 76, y: 64, w: 48, h: 56 },
    back: { x: 74, y: 60, w: 52, h: 70 },
    "left-chest": { x: 112, y: 62, w: 16, h: 16 },
    sleeve: { x: 152, y: 84, w: 12, h: 26 },
    hood: { x: 93, y: 18, w: 14, h: 12 },
  },
  crewneck: {
    front: { x: 74, y: 54, w: 52, h: 60 },
    back: { x: 74, y: 54, w: 52, h: 66 },
    "left-chest": { x: 112, y: 46, w: 16, h: 16 },
    sleeve: { x: 152, y: 82, w: 12, h: 26 },
  },
  joggers: {
    "left-leg": { x: 114, y: 110, w: 20, h: 44 },
  },
  fabric: {
    "all-over": { x: 24, y: 24, w: 152, h: 158 },
  },
};

export interface PreviewPrint {
  placementId: string;
  imageUrl?: string;
}

interface Props {
  productId: ProductId;
  colorHex: string;
  prints?: PreviewPrint[];
  /** Accent dot shown when no artwork is placed yet (marketing use). */
  showAccentDot?: boolean;
  className?: string;
  title?: string;
}

const isImage = (url?: string) => !!url && !/\.pdf($|\?)/i.test(url);

export function GarmentPreview({ productId, colorHex, prints = [], showAccentDot, className, title }: Props) {
  const shape = SHAPES[productId];
  const boxes = BOXES[productId];
  const clipId = `clip-${productId}`;
  // The preview shows the front view; the back print replaces the front box only if there is no front print.
  const visible = prints.filter((p) => p.placementId !== "back" || !prints.some((q) => q.placementId === "front"));

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={title ?? "Garment preview"}>
      <defs>
        <clipPath id={clipId}>
          <path d={shape.body} />
        </clipPath>
      </defs>
      <path d={shape.body} fill={colorHex} stroke="rgba(30,42,34,0.18)" strokeWidth="1" strokeLinejoin="round" />
      {shape.details?.map((d) => (
        <path key={d} d={d} fill="none" stroke="rgba(30,42,34,0.16)" strokeWidth="1" />
      ))}

      {productId === "fabric" && visible[0]?.imageUrl && isImage(visible[0].imageUrl) && (
        <g clipPath={`url(#${clipId})`}>
          <defs>
            <pattern id="fabric-repeat" width="38" height="38" patternUnits="userSpaceOnUse">
              <image href={visible[0].imageUrl} width="38" height="38" preserveAspectRatio="xMidYMid slice" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="200" height="200" fill="url(#fabric-repeat)" />
        </g>
      )}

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
            />
          ) : (
            <rect
              key={p.placementId}
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="2"
              fill="rgba(251,249,244,0.25)"
              stroke="#B08D57"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
          );
        })}

      {showAccentDot && prints.length === 0 && productId !== "fabric" && (
        <circle cx="100" cy={productId === "joggers" ? 60 : 84} r="11" fill="#B08D57" />
      )}
    </svg>
  );
}
