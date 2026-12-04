// Trang lộ trình các khoá học AI: /lo-trinh
// Trang tĩnh (không dùng CSDL); nội dung và dữ liệu khoá nằm trong templates/lo-trinh.html
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

let cached;

export async function GET() {
  cached ??= await fs.readFile(path.join(process.cwd(), "templates", "lo-trinh.html"), "utf8");
  return new Response(cached, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
