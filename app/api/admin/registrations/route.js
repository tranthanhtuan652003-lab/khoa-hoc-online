import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { listRegistrations, STATUSES } from "@/lib/registrations";

const csvCell = (v) => {
  let s = v instanceof Date ? v.toLocaleString("vi-VN", { timeZone: "UTC" }) /* giá trị đã là giờ VN */ : String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = "'" + s; // chống CSV injection khi mở bằng Excel
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET = adminRoute(async (request) => {
  const sp = request.nextUrl.searchParams;
  const opts = { q: sp.get("q") || "", status: sp.get("status") || "" };

  if (sp.get("format") === "csv") {
    const { rows } = await listRegistrations({ ...opts, pageSize: 500 });
    const cols = [
      ["reg_code", "Mã ĐK"], ["created_at", "Thời gian"], ["fullname", "Họ tên"], ["phone", "SĐT"],
      ["email", "Email"], ["course_name", "Khóa học"], ["price_text", "Học phí"],
      ["learning_mode", "Hình thức"], ["status", "Trạng thái"], ["note", "Ghi chú"],
    ];
    const csv = [cols.map((c) => csvCell(c[1])).join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c[0]])).join(","))].join("\r\n");
    return new Response("\uFEFF" + csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="dang-ky-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  const data = await listRegistrations({ ...opts, page: sp.get("page"), pageSize: sp.get("pageSize") });
  return NextResponse.json({ ...data, statuses: STATUSES });
});
