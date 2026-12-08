/** Shared between the upload button (browser) and /api/upload (server). */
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
  const starts = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (starts([0xff, 0xd8, 0xff])) return "jpg";
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  if (starts([0x25, 0x50, 0x44, 0x46, 0x2d])) return "pdf";
  return null;
}
