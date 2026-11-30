import { NextRequest, NextResponse } from "next/server";
import { parseId, requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

function parseNullableInt(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null;
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const brandId = parseId(String(body.brandId ?? ""));
    const price = Number(body.price);

    if (!name || !brandId || !Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Thiếu tên gói, thương hiệu hoặc giá bán không hợp lệ" },
        { status: 400 }
      );
    }

    const created = await prisma.product.create({
      data: {
        brandId,
        name,
        subGroup: String(body.subGroup ?? "").trim(),
        pricingMode: String(body.pricingMode ?? "FIXED").trim() || "FIXED",
        minQty: parseNullableInt(body.minQty) ?? 1,
        maxQty: parseNullableInt(body.maxQty) ?? 100000,
        metadata: String(body.metadata ?? "").trim() || null,
        price: Math.round(price),
        originalPrice: parseNullableInt(body.originalPrice),
        stockStatus: String(body.stockStatus ?? "IN_STOCK"),
        stockCount: parseNullableInt(body.stockCount),
        features: String(body.features ?? "").trim(),
        warranty: String(body.warranty ?? "").trim(),
        badge: String(body.badge ?? "").trim(),
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isVisible: body.isVisible !== false,
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Không thể tạo sản phẩm" },
      { status: 500 }
    );
  }
}
