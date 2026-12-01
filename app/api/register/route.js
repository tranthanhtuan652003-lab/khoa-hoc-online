// API công khai: nhận form "ĐIỀN THÔNG TIN ĐĂNG KÝ HỌC" và lưu vào bảng registrations
import { NextResponse } from "next/server";
import { createRegistration, ValidationError } from "@/lib/registrations";

export const runtime = "nodejs";

// Chống spam theo IP: chỉ đếm các lần LƯU THÀNH CÔNG (gõ sai rồi sửa lại không bị tính),
// tối đa 10 đăng ký mới / 10 phút cho mỗi IP.
const hits = globalThis.__regHitsV2 || (globalThis.__regHitsV2 = new Map());
const WINDOW = 10 * 60 * 1000;
const LIMIT = 10;

function recent(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || now - v[v.length - 1] > WINDOW) hits.delete(k);
  return list;
}

function clientIp(request) {
  return (
    (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });

  // Honeypot: ô ẩn "website" mà người thật không điền
  if (body.website) return NextResponse.json({ ok: true, reg_code: "DK-OK" });

  const ip = clientIp(request);
  const list = recent(ip);
  if (list.length >= LIMIT) {
    return NextResponse.json({ error: "Bạn gửi quá nhiều đăng ký, vui lòng thử lại sau ít phút hoặc gọi Hotline." }, { status: 429 });
  }

  try {
    const result = await createRegistration(body);
    if (!result.duplicate) list.push(Date.now());
    return NextResponse.json({ ok: true, ...result }, { status: result.duplicate ? 200 : 201 });
  } catch (e) {
    if (e instanceof ValidationError) return NextResponse.json({ error: e.message, errors: e.errors }, { status: 422 });
    console.error("Lỗi lưu đăng ký:", e);
    return NextResponse.json({ error: "Hệ thống đang bận, vui lòng thử lại hoặc gọi Hotline." }, { status: 500 });
  }
}
