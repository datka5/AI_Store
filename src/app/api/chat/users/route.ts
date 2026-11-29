import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim().replace(/^@/, "") ?? "";

  const users = await prisma.user.findMany({
    where: {
      id: { not: user.id },
      status: "active",
      ...(q
        ? {
            OR: [
              { username: { contains: q } },
              { fullName: { contains: q } },
              { email: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: [{ isVerified: "desc" }, { id: "asc" }],
    take: 20,
    select: {
      id: true,
      username: true,
      fullName: true,
      avatar: true,
      isVerified: true,
      role: true,
    },
  });

  return NextResponse.json({ users });
}
