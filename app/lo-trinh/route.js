// Trang lộ trình các khoá học AI: /lo-trinh (khung trang chính + templates/lo-trinh.html)
import { roadmapPage } from "@/lib/page";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return roadmapPage();
}
