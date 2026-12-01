import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/content";

export const GET = adminRoute(async () => NextResponse.json(await getSettings()));

export const PUT = adminRoute(async (request) => {
  const values = await request.json();
  const updated = await updateSettings(values);
  return NextResponse.json({ ok: true, updated });
});
