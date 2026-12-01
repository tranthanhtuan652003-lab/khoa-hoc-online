// Tải ảnh từ máy lên (chỉ admin) -> lưu vào bảng uploads, trả về đường dẫn /media/<id>
import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";

export const runtime = "nodejs";

export const POST = adminRoute(async (request) => {
  const form = await request.formData();
  const saved = await saveUpload(form.get("file"));
  return NextResponse.json(saved, { status: 201 });
});
