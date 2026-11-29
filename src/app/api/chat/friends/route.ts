import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const rows = await prisma.friendship.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      friend: {
        select: {
          id: true,
          username: true,
          fullName: true,
          avatar: true,
          isVerified: true,
          role: true,
        },
      },
    },
  });

  return NextResponse.json({ friends: rows.map((r) => r.friend) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const friendId = Number(body?.friendId);
    if (!Number.isInteger(friendId) || friendId <= 0 || friendId === user.id) {
      return NextResponse.json(
        { error: "Người dùng không hợp lệ" },
        { status: 400 }
      );
    }

    await prisma.friendship.upsert({
      where: { userId_friendId: { userId: user.id, friendId } },
      update: {},
      create: { userId: user.id, friendId },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("POST /api/chat/friends error:", error);
    return NextResponse.json(
      { error: "Không thể thêm bạn bè" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const friendId = Number(req.nextUrl.searchParams.get("friendId"));
  if (!Number.isInteger(friendId) || friendId <= 0) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  await prisma.friendship.deleteMany({
    where: { userId: user.id, friendId },
  });

  return NextResponse.json({ ok: true });
}
