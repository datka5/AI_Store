import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { parseId, requireAdmin } from "@/lib/admin-api";
import { getCurrentUser } from "@/lib/auth";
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
    const currentUser = await getCurrentUser();
    const body = await req.json();

    if (currentUser && currentUser.id === id) {
      if (body.status === "inactive") {
        return NextResponse.json(
          { error: "Không thể tự khóa tài khoản Admin đang đăng nhập" },
          { status: 400 }
        );
      }
      if (body.role === "user") {
        return NextResponse.json(
          { error: "Không thể tự hạ quyền tài khoản Admin đang đăng nhập" },
          { status: 400 }
        );
      }
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy người dùng" },
        { status: 404 }
      );
    }

    const data: Record<string, unknown> = {};
    if (body.username !== undefined) data.username = String(body.username).trim();
    if (body.email !== undefined)
      data.email = String(body.email).trim().toLowerCase();
    if (body.fullName !== undefined) data.fullName = String(body.fullName).trim();
    if (body.role === "admin" || body.role === "user") data.role = body.role;
    if (body.status === "active" || body.status === "inactive") {
      data.status = body.status;
    }
    if (body.isVerified !== undefined) {
      data.isVerified = Boolean(body.isVerified);
    }
    if (body.phone !== undefined) data.phone = String(body.phone).trim();
    if (body.telegram !== undefined) data.telegram = String(body.telegram).trim();
    if (body.occupation !== undefined)
      data.occupation = String(body.occupation).trim();
    if (body.hometown !== undefined) data.hometown = String(body.hometown).trim();
    if (body.note !== undefined) data.note = String(body.note).trim();

    let nextBalance: number | undefined;
    if (body.balance !== undefined && Number.isFinite(Number(body.balance))) {
      nextBalance = Math.max(0, Math.round(Number(body.balance)));
      data.balance = nextBalance;
    } else if (
      body.balanceDelta !== undefined &&
      Number.isFinite(Number(body.balanceDelta))
    ) {
      nextBalance = Math.max(
        0,
        existing.balance + Math.round(Number(body.balanceDelta))
      );
      data.balance = nextBalance;
    }

    if (typeof body.newPassword === "string" && body.newPassword.length > 0) {
      if (body.newPassword.length < 6) {
        return NextResponse.json(
          { error: "Mật khẩu mới phải có tối thiểu 6 ký tự" },
          { status: 400 }
        );
      }
      data.password = await bcrypt.hash(body.newPassword, 10);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data,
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
          note: true,
          lastLoginAt: true,
          createdAt: true,
        },
      });

      if (nextBalance !== undefined && nextBalance !== existing.balance) {
        const diff = nextBalance - existing.balance;
        await tx.walletTransaction.create({
          data: {
            userId: id,
            type: diff > 0 ? "DEPOSIT" : "ADJUST",
            amount: Math.abs(diff),
            balanceAfter: nextBalance,
            description:
              diff > 0
                ? "Admin cộng số dư vào ví"
                : "Admin điều chỉnh giảm số dư ví",
          },
        });
      }

      return u;
    });

    return NextResponse.json({
      ...updated,
      lastLoginAt: updated.lastLoginAt ? updated.lastLoginAt.toISOString() : null,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật người dùng" },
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

  const currentUser = await getCurrentUser();
  if (currentUser && currentUser.id === id) {
    return NextResponse.json(
      { error: "Không thể tự xóa tài khoản Admin đang đăng nhập" },
      { status: 400 }
    );
  }

  try {
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa người dùng" },
      { status: 500 }
    );
  }
}
