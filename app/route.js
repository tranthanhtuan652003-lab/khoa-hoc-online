// Trang chủ: templates/index.html + dữ liệu khóa học & bảng giá từ SQL Server
import { homePage } from "@/lib/page";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return homePage();
}
