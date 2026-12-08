import { readUpload } from "@/lib/server/storage";

/**
 * Serves an original design file to the print team.
 * Always as a download (never rendered in the browser), so SVG or PDF
 * content from customers can't run as a page on our domain.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/original/[file]">) {
  const { file } = await params;
  if (!/^[a-f0-9]{24}\.(ai|psd|eps|svg|tif|pdf|zip)$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }

  const data = await readUpload(file, "original");
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": "application/octet-stream",
      "content-disposition": `attachment; filename="${file}"`,
      "cache-control": "private, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
    },
  });
}
