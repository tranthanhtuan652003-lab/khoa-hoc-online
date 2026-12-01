// Trả ảnh đã tải lên: /media/<id>
import { getUpload } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(_request, ctx) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response("Not found", { status: 404 });
  const row = await getUpload(id);
  if (!row) return new Response("Not found", { status: 404 });
  return new Response(row.data, {
    headers: {
      "Content-Type": row.mime_type,
      // ảnh không bao giờ đổi nội dung (đổi ảnh = id mới) nên cache lâu
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
