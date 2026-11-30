import { NextRequest, NextResponse } from "next/server";
import { ensureUniqueSlug, requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Tên danh mục không được để trống" },
        { status: 400 }
      );
    }

    const slug = await ensureUniqueSlug(name, async (s) => {
      const found = await prisma.category.findUnique({ where: { slug: s } });
      return Boolean(found);
    });

    const created = await prisma.category.create({
      data: {
        name,
        slug,
        groupName: String(body.groupName ?? "DỊCH VỤ KHÁC").trim() || "DỊCH VỤ KHÁC",
        layoutType: String(body.layoutType ?? "DEFAULT").trim() || "DEFAULT",
        icon: String(body.icon ?? "Layers").trim() || "Layers",
        description: String(body.description ?? "").trim(),
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isVisible: body.isVisible !== false,
      },
      include: { brands: { include: { products: true } } },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/categories error:", error);
    return NextResponse.json(
      { error: "Không thể tạo danh mục" },
      { status: 500 }
    );
  }
}
