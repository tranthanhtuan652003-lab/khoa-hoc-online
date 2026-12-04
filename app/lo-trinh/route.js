// Trang lộ trình các khoá học AI: /lo-trinh
// Trang tĩnh (không dùng CSDL); nội dung và dữ liệu khoá nằm trong templates/lo-trinh.html
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isDev = process.env.NODE_ENV !== "production";
let cached;

export async function GET() {
  // Khi chạy thử (next dev) luôn đọc lại tệp để thấy ngay thay đổi; bản chạy thật thì đọc một lần.
  const html = isDev || !cached
    ? await fs.readFile(path.join(process.cwd(), "templates", "lo-trinh.html"), "utf8")
    : cached;
  if (!isDev) cached = html;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": isDev ? "no-store" : "public, max-age=300",
    },
  });
}
