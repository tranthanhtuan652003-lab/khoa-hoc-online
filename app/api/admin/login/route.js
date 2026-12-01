import { NextResponse } from "next/server";
import { checkPassword, createToken, cookieOptions, COOKIE } from "@/lib/auth";

export async function POST(request) {
  const { password } = await request.json().catch(() => ({}));
  if (!checkPassword(password)) return NextResponse.json({ error: "Sai mật khẩu" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(), cookieOptions());
  return res;
}
