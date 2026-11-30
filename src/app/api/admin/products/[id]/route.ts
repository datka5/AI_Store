import { NextRequest, NextResponse } from "next/server";
import { parseId, requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

function parseNullableInt(val: unknown): number | null {
  if (val === null || val === undefined || val === "") return null;
  const num = Number(val);
  return Number.isFinite(num) && num >= 0 ? Math.round(num) : null;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.subGroup !== undefined) data.subGroup = String(body.subGroup).trim();
    if (body.pricingMode !== undefined) data.pricingMode = String(body.pricingMode).trim();
    if (body.minQty !== undefined) data.minQty = parseNullableInt(body.minQty) ?? 1;
    if (body.maxQty !== undefined) data.maxQty = parseNullableInt(body.maxQty) ?? 100000;
    if (body.metadata !== undefined) data.metadata = String(body.metadata ?? "").trim() || null;
    if (body.brandId !== undefined) {
      const bId = parseId(String(body.brandId));
      if (bId) data.brandId = bId;
    }
    if (body.price !== undefined && Number.isFinite(Number(body.price))) {
      data.price = Math.max(0, Math.round(Number(body.price)));
    }
    if (body.originalPrice !== undefined) {
      data.originalPrice = parseNullableInt(body.originalPrice);
    }
    if (body.stockStatus !== undefined) {
      data.stockStatus = String(body.stockStatus);
    }
    if (body.stockCount !== undefined) {
      data.stockCount = parseNullableInt(body.stockCount);
    }
    if (body.features !== undefined) {
      data.features = String(body.features).trim();
    }
    if (body.warranty !== undefined) {
      data.warranty = String(body.warranty).trim();
    }
    if (body.badge !== undefined) {
      data.badge = String(body.badge).trim();
    }
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      data.sortOrder = Number(body.sortOrder);
    }
    if (body.isVisible !== undefined) {
      data.isVisible = Boolean(body.isVisible);
    }

    const updated = await prisma.product.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật sản phẩm" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin();
  if (authError) return authError;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa sản phẩm" },
      { status: 500 }
    );
  }
}
