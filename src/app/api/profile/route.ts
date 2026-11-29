import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function sanitizeAvatar(raw: unknown): string {
  const val = String(raw ?? "").trim();
  if (!val) return "";
  if (val.startsWith("preset:")) return val.slice(0, 40);
  if (/^https?:\/\/[^\s"'<>]+$/i.test(val)) return val.slice(0, 300);
  return "";
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName: String(body?.fullName ?? user.fullName).trim().slice(0, 80),
        phone: String(body?.phone ?? user.phone).trim().slice(0, 30),
        telegram: String(body?.telegram ?? user.telegram).trim().slice(0, 60),
        occupation: String(body?.occupation ?? user.occupation).trim().slice(0, 80),
        hometown: String(body?.hometown ?? user.hometown).trim().slice(0, 80),
        ...(body?.avatar !== undefined ? { avatar: sanitizeAvatar(body.avatar) } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        avatar: true,
        role: true,
        status: true,
        balance: true,
        phone: true,
        telegram: true,
        occupation: true,
        hometown: true,
        isVerified: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      user: {
        ...updated,
        lastLoginAt: updated.lastLoginAt
          ? updated.lastLoginAt.toISOString()
          : null,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật hồ sơ" },
      { status: 500 }
    );
  }
}
