/** Shared between the upload buttons (browser) and /api/upload (server). */

export type UploadKind = "artwork" | "original";

// ---------- preview artwork (shown on the garment) ----------

export const UPLOAD_MAX_BYTES = 20 * 1024 * 1024;

export const UPLOAD_TYPES = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  pdf: "application/pdf",
} as const;

export type UploadExt = keyof typeof UPLOAD_TYPES;

export const UPLOAD_ACCEPT = ".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf";

/** Detects the real file type from its first bytes, ignoring the file name. */
export function sniffType(bytes: Uint8Array): UploadExt | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  if (startsWith(bytes, PDF)) return "pdf";
  return null;
}

// ---------- original design file (full quality, for the print team) ----------

export const ORIGINAL_MAX_BYTES = 100 * 1024 * 1024;

export const ORIGINAL_EXTS = ["ai", "psd", "eps", "svg", "tif", "pdf", "zip"] as const;
export type OriginalExt = (typeof ORIGINAL_EXTS)[number];

export const ORIGINAL_ACCEPT = ".ai,.psd,.eps,.svg,.tif,.tiff,.pdf,.zip";
export const ORIGINAL_LABEL = "AI, PSD, EPS, SVG, TIFF, PDF or ZIP";

/** File extension from a file name, normalised (tiff -> tif). */
export function originalExtFromName(name: string): OriginalExt | null {
  const raw = name.toLowerCase().split(".").pop() ?? "";
  const ext = raw === "tiff" ? "tif" : raw;
  return (ORIGINAL_EXTS as readonly string[]).includes(ext) ? (ext as OriginalExt) : null;
}

/** Checks that the file content really is what its extension says. */
export function originalMatches(ext: OriginalExt, bytes: Uint8Array): boolean {
  switch (ext) {
    case "pdf":
      return startsWith(bytes, PDF);
    case "ai": // Illustrator files are PDF- or PostScript-based
      return startsWith(bytes, PDF) || startsWith(bytes, PS);
    case "eps":
      return startsWith(bytes, PS) || startsWith(bytes, [0xc5, 0xd0, 0xd3, 0xc6]);
    case "psd":
      return startsWith(bytes, [0x38, 0x42, 0x50, 0x53]); // 8BPS
    case "tif":
      return startsWith(bytes, [0x49, 0x49, 0x2a, 0x00]) || startsWith(bytes, [0x4d, 0x4d, 0x00, 0x2a]);
    case "zip":
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]);
    case "svg": {
      const head = new TextDecoder().decode(bytes.subarray(0, 2048)).replace(/^﻿/, "").trimStart();
      return (head.startsWith("<?xml") || head.startsWith("<svg") || head.startsWith("<!--")) && head.includes("<svg");
    }
  }
}

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const PS = [0x25, 0x21, 0x50, 0x53]; // %!PS

function startsWith(bytes: Uint8Array, sig: number[], offset = 0) {
  return sig.every((b, i) => bytes[offset + i] === b);
}

export const formatMB = (bytes: number) => `${Math.round(bytes / 1024 / 1024)} MB`;
