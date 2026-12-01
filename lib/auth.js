import crypto from "crypto";
import { NextResponse } from "next/server";

export const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 8; // 8 giờ

function secret() {
  const s = process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("Chưa cấu hình ADMIN_PASSWORD trong .env.local");
  return s;
}

function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

export function checkPassword(password) {
  const a = Buffer.from(String(password || ""));
  const b = Buffer.from(secret());
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function createToken() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export function isAuthed(request) {
  const token = request.cookies.get(COOKIE)?.value;
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = sign(exp);
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function cookieOptions() {
  return { httpOnly: true, sameSite: "lax", path: "/", maxAge: MAX_AGE, secure: process.env.NODE_ENV === "production" };
}

// Bọc handler API: trả 401 nếu chưa đăng nhập, 500 kèm thông báo nếu lỗi
export function adminRoute(handler) {
  return async (request, ctx) => {
    if (!isAuthed(request)) return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    try {
      return await handler(request, ctx);
    } catch (e) {
      console.error(e);
      return NextResponse.json({ error: e.message || "Lỗi máy chủ" }, { status: 400 });
    }
  };
}
