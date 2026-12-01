import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { updateCategory, deleteCategory } from "@/lib/categories";

async function idOf(ctx) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) throw new Error("ID không hợp lệ");
  return id;
}

export const PUT = adminRoute(async (request, ctx) => {
  const row = await updateCategory(await idOf(ctx), await request.json());
  return row ? NextResponse.json(row) : NextResponse.json({ error: "Không tìm thấy danh mục" }, { status: 404 });
});

export const DELETE = adminRoute(async (_request, ctx) => {
  const n = await deleteCategory(await idOf(ctx));
  return n ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Không tìm thấy danh mục" }, { status: 404 });
});
