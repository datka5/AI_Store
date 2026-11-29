import { NextRequest, NextResponse } from "next/server";
import { parseId, requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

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
    if (body.categoryId !== undefined) {
      const catId = parseId(String(body.categoryId));
      if (catId) data.categoryId = catId;
    }
    if (body.color !== undefined) data.color = String(body.color).trim();
    if (body.badgeText !== undefined) data.badgeText = String(body.badgeText).trim();
    if (body.logoUrl !== undefined) data.logoUrl = String(body.logoUrl).trim();
    if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
      data.sortOrder = Number(body.sortOrder);
    }
    if (body.isVisible !== undefined) data.isVisible = Boolean(body.isVisible);

    const updated = await prisma.brand.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/brands/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật thương hiệu" },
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
    await prisma.brand.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/brands/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa thương hiệu" },
      { status: 500 }
    );
  }
}
