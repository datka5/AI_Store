import { redirect } from "next/navigation";
import { MessagesClient } from "@/components/MessagesClient";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getStoreData } from "@/lib/store-data";
import type { ConversationDTO } from "@/types/store";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const [{ config, categories }, convs, friendRows] = await Promise.all([
    getStoreData(false),
    prisma.conversation.findMany({
      where: { OR: [{ userAId: user.id }, { userBId: user.id }] },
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
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    }),
    prisma.friendship.findMany({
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
    }),
  ]);

  const initialConversations: ConversationDTO[] = convs.map((c) => {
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
      unreadCount: 0,
      lastMessageAt: c.lastMessageAt.toISOString(),
    };
  });

  return (
    <MessagesClient
      config={config}
      categories={categories}
      user={user}
      initialConversations={initialConversations}
      initialFriends={friendRows.map((f) => f.friend)}
    />
  );
}
