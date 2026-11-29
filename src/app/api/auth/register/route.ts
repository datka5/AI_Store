import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body?.username ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    if (!username || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng điền đầy đủ họ tên, email và mật khẩu.",
        },
        { status: 400 }
      );
    }

    if (username.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Tên tài khoản phải có tối thiểu 2 ký tự.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Địa chỉ email không hợp lệ." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Mật khẩu phải có tối thiểu 6 ký tự." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: { email: true, username: true },
    });

    if (existing) {
      const isEmailTaken = existing.email.toLowerCase() === email;
      return NextResponse.json(
        {
          success: false,
          message: isEmailTaken
            ? "Địa chỉ email này đã được sử dụng."
            : "Tên tài khoản này đã được sử dụng.",
        },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        role: "user",
        status: "active",
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        status: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký tài khoản thành công! Bạn có thể đăng nhập ngay.",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      { success: false, message: "Lỗi máy chủ khi đăng ký tài khoản." },
      { status: 500 }
    );
  }
}
