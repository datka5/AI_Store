import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getAccountStats } from "@/lib/store-data";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const stats = await getAccountStats(user.id, user.createdAt);
  return NextResponse.json({ user, stats });
}
