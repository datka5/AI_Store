import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { emitChatMessage } from "@/lib/chat-bus";
import { prisma } from "@/lib/prisma";

function orderedPair(a: number, b: number): [number, number] {
  return a < b ? [a, b] : [b, a];
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const convIdParam = Number(req.nextUrl.searchParams.get("conversationId"));
  const peerIdParam = Number(req.nextUrl.searchParams.get("peerId"));

  let conversation = null;

  if (Number.isInteger(convIdParam) && convIdParam > 0) {
    conversation = await prisma.conversation.findFirst({
      where: {
        id: convIdParam,
        OR: [{ userAId: user.id }, { userBId: user.id }],
      },
    });
  } else if (
    Number.isInteger(peerIdParam) &&
    peerIdParam > 0 &&
    peerIdParam !== user.id
  ) {
    const [userAId, userBId] = orderedPair(user.id, peerIdParam);
    conversation = await prisma.conversation.findUnique({
      where: { userAId_userBId: { userAId, userBId } },
    });
  }

  if (!conversation) {
    return NextResponse.json({ conversationId: null, messages: [] });
  }

  // Mark incoming messages as read
  await prisma.message.updateMany({
    where: {
      conversationId: conversation.id,
      senderId: { not: user.id },
      isRead: false,
    },
    data: { isRead: true },
  });

  const rows = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    take: 120,
  });

  return NextResponse.json({
    conversationId: conversation.id,
    messages: rows.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const content = String(body?.content ?? "").trim();
    const convId = Number(body?.conversationId);
    const peerId = Number(body?.peerId);

    if (!content) {
      return NextResponse.json(
        { error: "Nội dung tin nhắn trống" },
        { status: 400 }
      );
    }

    let conversation = null;
    let recipientId = 0;

    if (Number.isInteger(convId) && convId > 0) {
      conversation = await prisma.conversation.findFirst({
        where: {
          id: convId,
          OR: [{ userAId: user.id }, { userBId: user.id }],
        },
      });
      if (conversation) {
        recipientId =
          conversation.userAId === user.id
            ? conversation.userBId
            : conversation.userAId;
      }
    } else if (
      Number.isInteger(peerId) &&
      peerId > 0 &&
      peerId !== user.id
    ) {
      const peerExists = await prisma.user.findUnique({
        where: { id: peerId },
        select: { id: true, status: true },
      });
      if (!peerExists || peerExists.status !== "active") {
        return NextResponse.json(
          { error: "Người nhận không tồn tại" },
          { status: 404 }
        );
      }
      const [userAId, userBId] = orderedPair(user.id, peerId);
      conversation = await prisma.conversation.upsert({
        where: { userAId_userBId: { userAId, userBId } },
        update: {},
        create: { userAId, userBId },
      });
      recipientId = peerId;
    }

    if (!conversation || !recipientId) {
      return NextResponse.json(
        { error: "Không tìm thấy cuộc hội thoại" },
        { status: 404 }
      );
    }

    const created = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: user.id,
        content: content.slice(0, 2000),
        isRead: false,
      },
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: created.createdAt },
    });

    const dto = {
      ...created,
      createdAt: created.createdAt.toISOString(),
    };

    emitChatMessage({
      type: "message",
      recipientUserId: recipientId,
      senderUserId: user.id,
      message: dto,
    });

    return NextResponse.json({ message: dto, conversationId: conversation.id }, { status: 201 });
  } catch (error) {
    console.error("POST /api/chat/messages error:", error);
    return NextResponse.json(
      { error: "Không thể gửi tin nhắn" },
      { status: 500 }
    );
  }
}
