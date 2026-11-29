import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { getAllOrdersForAdmin } from "@/lib/store-data";

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const orders = await getAllOrdersForAdmin();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách đơn hàng" },
      { status: 500 }
    );
  }
}
