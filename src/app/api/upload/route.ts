import { randomBytes } from "node:crypto";
import {
  ORIGINAL_LABEL,
  ORIGINAL_MAX_BYTES,
  UPLOAD_MAX_BYTES,
  formatMB,
  originalExtFromName,
  originalMatches,
  sniffType,
  type UploadKind,
} from "@/lib/upload-rules";
import { saveUpload } from "@/lib/server/storage";

/**
 * POST multipart/form-data
 *   file: the file
 *   kind: "artwork" (default, preview image shown on the garment)
 *       | "original" (full-quality design file for the print team)
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const kind: UploadKind = url.searchParams.get("kind") === "original" ? "original" : "artwork";
  const max = kind === "original" ? ORIGINAL_MAX_BYTES : UPLOAD_MAX_BYTES;
  const tooLarge = () => Response.json({ error: `File is too large (max ${formatMB(max)}).` }, { status: 413 });

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > max + 64 * 1024) return tooLarge();

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Please choose a file." }, { status: 400 });
  }
  if (file.size > max) return tooLarge();

  const bytes = new Uint8Array(await file.arrayBuffer());

  let ext: string | null;
  if (kind === "original") {
    const fromName = originalExtFromName(file.name);
    ext = fromName && originalMatches(fromName, bytes) ? fromName : null;
    if (!ext) {
      return Response.json(
        { error: `Please upload an ${ORIGINAL_LABEL} file. The file content must match its extension.` },
        { status: 415 },
      );
    }
  } else {
    ext = sniffType(bytes);
    if (!ext) {
      return Response.json({ error: "Please upload a PNG, JPG, WEBP or PDF file." }, { status: 415 });
    }
  }

  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  try {
    await saveUpload(name, bytes, kind);
  } catch (err) {
    console.error("[upload]", err);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }

  const displayName = file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || `design.${ext}`;
  const base = kind === "original" ? "/api/original" : "/api/artwork";
  return Response.json({ url: `${base}/${name}`, name: displayName, size: file.size });
}
