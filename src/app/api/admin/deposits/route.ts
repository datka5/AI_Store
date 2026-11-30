import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getAllDepositsForAdmin } from "@/lib/store-data";

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  const deposits = await getAllDepositsForAdmin();
  return NextResponse.json({ deposits });
}
