// Trang chi tiết khóa học: /khoa-hoc/<mã khóa>
import { coursePage } from "@/lib/page";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request, ctx) {
  const { code } = await ctx.params;
  return coursePage(decodeURIComponent(code));
}
