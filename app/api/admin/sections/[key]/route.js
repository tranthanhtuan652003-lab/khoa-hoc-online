import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { saveSection, resetSection, getSections } from "@/lib/sections";

// body = { data, layout } để lưu, hoặc { reset: true } để khôi phục nội dung mặc định
export const PUT = adminRoute(async (request, ctx) => {
  const { key } = await ctx.params;
  const body = await request.json();
  if (body.reset) await resetSection(key);
  else await saveSection(key, body);
  return NextResponse.json((await getSections()).find((s) => s.key === key));
});
