import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import {
  AUTH_COOKIE_NAME,
  createUserSessionToken,
  getAdminPassword,
  isAdminAuthenticated,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body?.email ?? "").trim();
    const password = String(body?.password ?? "");

    if (!password) {
      return NextResponse.json(
        { error: "Vui lòng nhập mật khẩu" },
        { status: 400 }
      );
    }

    let adminUser = identifier
      ? await prisma.user.findFirst({
          where: {
            OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
            role: "admin",
          },
        })
      : await prisma.user.findFirst({
          where: { role: "admin", status: "active" },
          orderBy: { id: "asc" },
        });

    let valid = false;
    if (adminUser) {
      if (adminUser.status !== "active") {
        return NextResponse.json(
          { error: "Tài khoản quản trị này đang bị khóa" },
          { status: 403 }
        );
      }
      valid = await bcrypt.compare(password, adminUser.password);
      if (!valid && !identifier && password === getAdminPassword()) {
        valid = true;
      }
    } else if (!identifier && password === getAdminPassword()) {
      // Bootstrap admin user if DB has no admin yet
      const hash = await bcrypt.hash(password, 10);
      adminUser = await prisma.user.create({
        data: {
          username: "admin",
          email: "admin@aistore.vn",
          password: hash,
          role: "admin",
          status: "active",
        },
      });
      valid = true;
    }

    if (!valid || !adminUser) {
      return NextResponse.json(
        { error: "Thông tin đăng nhập quản trị không chính xác" },
        { status: 401 }
      );
    }

    await prisma.user.update({
      where: { id: adminUser.id },
      data: { lastLoginAt: new Date() },
    });

    const token = createUserSessionToken(
      { id: adminUser.id, role: adminUser.role },
      false
    );
    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      req.nextUrl.protocol === "https:";

    const res = NextResponse.json({ authenticated: true });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
      secure: isHttps,
    });
    return res;
  } catch (error) {
    console.error("POST /api/admin/login error:", error);
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(AUTH_COOKIE_NAME);
  return res;
}
