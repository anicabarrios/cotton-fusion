import { UPLOAD_TYPES, type UploadExt } from "@/lib/upload-rules";
import { readUpload } from "@/lib/server/storage";

export async function GET(_request: Request, { params }: RouteContext<"/api/artwork/[file]">) {
  const { file } = await params;
  const match = /^([a-f0-9]{24})\.(png|jpg|webp|pdf)$/.exec(file);
  if (!match) return new Response("Not found", { status: 404 });

  const data = await readUpload(file);
  if (!data) return new Response("Not found", { status: 404 });

  const ext = match[2] as UploadExt;
  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": UPLOAD_TYPES[ext],
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
      ...(ext === "pdf" ? { "content-disposition": `inline; filename="${file}"` } : {}),
    },
  });
}
