import { NextRequest, NextResponse } from "next/server";
import { ensureUniqueSlug, parseId, requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const categoryId = parseId(String(body.categoryId ?? ""));
    if (!name || !categoryId) {
      return NextResponse.json(
        { error: "Thiếu tên thương hiệu hoặc danh mục" },
        { status: 400 }
      );
    }

    const slug = await ensureUniqueSlug(name, async (s) => {
      const found = await prisma.brand.findUnique({ where: { slug: s } });
      return Boolean(found);
    });

    const badgeText =
      String(body.badgeText ?? "").trim() || name.slice(0, 3).toUpperCase();

    const created = await prisma.brand.create({
      data: {
        categoryId,
        name,
        slug,
        color: String(body.color ?? "#3b82f6").trim() || "#3b82f6",
        badgeText,
        logoUrl: String(body.logoUrl ?? "").trim(),
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isVisible: body.isVisible !== false,
      },
      include: { products: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/brands error:", error);
    return NextResponse.json(
      { error: "Không thể tạo thương hiệu" },
      { status: 500 }
    );
  }
}
