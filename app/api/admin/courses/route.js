import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/auth";
import { listCourses, createCourse } from "@/lib/content";

export const GET = adminRoute(async () => NextResponse.json(await listCourses()));

export const POST = adminRoute(async (request) => NextResponse.json(await createCourse(await request.json()), { status: 201 }));
