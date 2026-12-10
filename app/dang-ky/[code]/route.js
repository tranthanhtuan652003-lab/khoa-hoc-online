import { aiRegistrationPage } from "@/lib/page";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request, { params }) {
  const { code } = await params;
  return aiRegistrationPage(code);
}
