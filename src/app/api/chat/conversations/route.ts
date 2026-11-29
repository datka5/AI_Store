import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ConversationDTO } from "@/types/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const convs = await prisma.conversation.findMany({
    where: {
      OR: [{ userAId: user.id }, { userBId: user.id }],
    },
    orderBy: { lastMessageAt: "desc" },
    include: {
      userA: {
        select: {
          id: true,
          username: true,
          fullName: true,
          avatar: true,
          isVerified: true,
          role: true,
        },
      },
      userB: {
        select: {
          id: true,
          username: true,
          fullName: true,
          avatar: true,
          isVerified: true,
          role: true,
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  const unreadGroups = await prisma.message.groupBy({
    by: ["conversationId"],
    where: {
      conversationId: { in: convs.map((c) => c.id) },
      senderId: { not: user.id },
      isRead: false,
    },
    _count: { _all: true },
  });

  const unreadMap = new Map<number, number>(
    unreadGroups.map((g) => [g.conversationId, g._count._all])
  );

  const formatted: ConversationDTO[] = convs.map((c) => {
    const peer = c.userAId === user.id ? c.userB : c.userA;
    const last = c.messages[0] ?? null;
    return {
      id: c.id,
      peer,
      lastMessage: last
        ? {
            content: last.content,
            senderId: last.senderId,
            createdAt: last.createdAt.toISOString(),
          }
        : null,
      unreadCount: unreadMap.get(c.id) ?? 0,
      lastMessageAt: c.lastMessageAt.toISOString(),
    };
  });

  return NextResponse.json({ conversations: formatted });
}
