import { randomBytes } from "node:crypto";
import { UPLOAD_MAX_BYTES, sniffType } from "@/lib/upload-rules";
import { saveUpload } from "@/lib/server/storage";

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > UPLOAD_MAX_BYTES + 64 * 1024) {
    return Response.json({ error: "File is too large (max 20 MB)." }, { status: 413 });
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Invalid upload." }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) {
    return Response.json({ error: "Please choose a file." }, { status: 400 });
  }
  if (file.size > UPLOAD_MAX_BYTES) {
    return Response.json({ error: "File is too large (max 20 MB)." }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniffType(bytes);
  if (!ext) {
    return Response.json({ error: "Please upload a PNG, JPG, WEBP or PDF file." }, { status: 415 });
  }

  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  try {
    await saveUpload(name, bytes);
  } catch (err) {
    console.error("[upload]", err);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }

  const displayName = file.name.replace(/[^\w.\- ()]/g, "_").slice(0, 120) || `artwork.${ext}`;
  return Response.json({ url: `/api/artwork/${name}`, name: displayName });
}
