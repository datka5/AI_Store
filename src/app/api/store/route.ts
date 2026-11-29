import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getStoreData } from "@/lib/store-data";

export async function GET(req: NextRequest) {
  try {
    const wantsAll = req.nextUrl.searchParams.get("all") === "1";
    const includeHidden = wantsAll ? await isAdminAuthenticated() : false;
    const data = await getStoreData(includeHidden);
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/store error:", error);
    return NextResponse.json(
      { error: "Không thể tải dữ liệu cửa hàng" },
      { status: 500 }
    );
  }
}
