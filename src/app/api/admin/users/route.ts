import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/admin-api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const users = await prisma.user.findMany({
      orderBy: { id: "asc" },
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
    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
        createdAt: u.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách người dùng" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const username = String(body?.username ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    const role = body?.role === "admin" ? "admin" : "user";
    const status = body?.status === "inactive" ? "inactive" : "active";
    const balance = Number.isFinite(Number(body?.balance))
      ? Math.max(0, Math.round(Number(body.balance)))
      : 0;

    if (!username || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Cần nhập tên, email hợp lệ và mật khẩu tối thiểu 6 ký tự" },
        { status: 400 }
      );
    }

    const dup = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (dup) {
      return NextResponse.json(
        { error: "Email hoặc tên đăng nhập đã tồn tại" },
        { status: 400 }
      );
    }

    const hash = await bcrypt.hash(password, 10);
    const created = await prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          username,
          email,
          fullName: String(body?.fullName ?? "").trim(),
          password: hash,
          role,
          status,
          balance,
          isVerified: Boolean(body?.isVerified),
          phone: String(body?.phone ?? "").trim(),
          note: String(body?.note ?? "").trim(),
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
          note: true,
          lastLoginAt: true,
          createdAt: true,
        },
      });

      if (balance > 0) {
        await tx.walletTransaction.create({
          data: {
            userId: u.id,
            type: "DEPOSIT",
            amount: balance,
            balanceAfter: balance,
            description: "Số dư khởi tạo từ Admin",
          },
        });
      }

      return u;
    });

    return NextResponse.json(
      {
        ...created,
        lastLoginAt: created.lastLoginAt
          ? created.lastLoginAt.toISOString()
          : null,
        createdAt: created.createdAt.toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/users error:", error);
    return NextResponse.json(
      { error: "Không thể tạo người dùng" },
      { status: 500 }
    );
  }
}
