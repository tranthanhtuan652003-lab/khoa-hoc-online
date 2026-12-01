import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { listCategories, createCategory } from "@/lib/categories";

export const GET = adminRoute(async () => NextResponse.json(await listCategories()));

export const POST = adminRoute(async (request) => NextResponse.json(await createCategory(await request.json()), { status: 201 }));
