import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { getSections, saveLayout } from "@/lib/sections";

export const GET = adminRoute(async () => NextResponse.json(await getSections()));

// Lưu thứ tự + ẩn/hiện + bố cục: body = { items: [{ key, is_visible, layout }] } theo thứ tự mới
export const PUT = adminRoute(async (request) => {
  const { items } = await request.json();
  await saveLayout(items);
  return NextResponse.json(await getSections());
});
