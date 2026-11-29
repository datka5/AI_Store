"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MessageSquare,
  Search,
  Send,
  SquarePen,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { UserAvatar, VerifiedBadge } from "@/components/UserAvatar";
import type {
  CategoryDTO,
  ChatMessageDTO,
  ChatPeerDTO,
  ConversationDTO,
  SessionUser,
  ShopConfigDTO,
} from "@/types/store";

interface MessagesClientProps {
  config: ShopConfigDTO;
  categories: CategoryDTO[];
  user: SessionUser;
  initialConversations: ConversationDTO[];
  initialFriends: ChatPeerDTO[];
}

export function MessagesClient({
  config,
  categories,
  user,
  initialConversations,
  initialFriends,
}: MessagesClientProps) {
  const [conversations, setConversations] =
    useState<ConversationDTO[]>(initialConversations);
  const [friends, setFriends] = useState<ChatPeerDTO[]>(initialFriends);
  const [friendsModalOpen, setFriendsModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ChatPeerDTO[]>([]);
  const [searching, setSearching] = useState(false);

  const [activePeer, setActivePeer] = useState<ChatPeerDTO | null>(
    initialConversations[0]?.peer ?? null
  );
  const [activeConvId, setActiveConvId] = useState<number | null>(
    initialConversations[0]?.id ?? null
  );
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/chat/conversations", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadMessages = useCallback(
    async (peer: ChatPeerDTO, convId: number | null) => {
      try {
        const param = convId
          ? `conversationId=${convId}`
          : `peerId=${peer.id}`;
        const res = await fetch(`/api/chat/messages?${param}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setActiveConvId(data.conversationId ?? null);
          setMessages(data.messages || []);
          loadConversations();
        }
      } catch {
        // ignore
      }
    },
    [loadConversations]
  );

  // Initial load for first active conversation
  useEffect(() => {
    if (activePeer) {
      loadMessages(activePeer, activeConvId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activePeer?.id]);

  // Realtime SSE stream
  useEffect(() => {
    const es = new EventSource("/api/chat/stream");
    es.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data) as {
          type?: string;
          message?: ChatMessageDTO;
        };
        if (payload.type === "message" && payload.message) {
          const incoming = payload.message;
          if (
            activeConvId === incoming.conversationId ||
            (activePeer &&
              (incoming.senderId === activePeer.id ||
                incoming.senderId === user.id))
          ) {
            setActiveConvId((prev) => prev ?? incoming.conversationId);
            setMessages((prev) =>
              prev.some((m) => m.id === incoming.id)
                ? prev
                : [...prev, incoming]
            );
          }
          loadConversations();
        }
      } catch {
        // ignore heartbeat/invalid JSON
      }
    };
    return () => es.close();
  }, [activeConvId, activePeer, user.id, loadConversations]);

  // Search users by @username or name
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/chat/users?q=${encodeURIComponent(q)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.users || []);
        }
      } finally {
        setSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function selectPeer(peer: ChatPeerDTO, convId: number | null = null) {
    setActivePeer(peer);
    setActiveConvId(convId);
    setSearchQuery("");
    setSearchResults([]);
    await loadMessages(peer, convId);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activePeer || !draft.trim() || sending) return;
    setSending(true);
    const content = draft.trim();
    setDraft("");

    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConvId,
          peerId: activePeer.id,
          content,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveConvId(data.conversationId);
        setMessages((prev) =>
          prev.some((m) => m.id === data.message.id)
            ? prev
            : [...prev, data.message]
        );
        loadConversations();
      }
    } finally {
      setSending(false);
    }
  }

  const isFriend = activePeer
    ? friends.some((f) => f.id === activePeer.id)
    : false;

  async function toggleFriend(peer: ChatPeerDTO) {
    const already = friends.some((f) => f.id === peer.id);
    if (already) {
      const res = await fetch(`/api/chat/friends?friendId=${peer.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setFriends((prev) => prev.filter((f) => f.id !== peer.id));
      }
    } else {
      const res = await fetch("/api/chat/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ friendId: peer.id }),
      });
      if (res.ok) {
        setFriends((prev) => [peer, ...prev]);
      }
    }
  }

  async function openFriendsList() {
    setFriendsModalOpen(true);
    try {
      const res = await fetch("/api/chat/users", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data.users || []);
      }
    } catch {
      // ignore
    }
  }

  return (
    <AppShell
      config={config}
      categories={categories}
      currentUser={user}
      pageTitle="Tin nhắn > Hộp thư"
    >
      <div className="mx-auto max-w-6xl space-y-4 text-slate-100">
        {/* Header Bar */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold text-white">Hộp thư</h1>
          <button
            onClick={openFriendsList}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-[#0b1324] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:text-white"
          >
            <Users className="h-4 w-4 text-blue-400" />
            <span>Bạn bè ({friends.length})</span>
          </button>
        </div>

        {/* 2-Column Chat Container */}
        <div className="grid h-[calc(100vh-200px)] min-h-[520px] grid-cols-1 overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1324] lg:grid-cols-[310px_1fr]">
          {/* Left Column: Conversations + Search */}
          <div className="flex flex-col border-b border-slate-800 bg-[#09101f] lg:border-r lg:border-b-0">
            <div className="border-b border-slate-800/80 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-white">Đoạn chat</span>
                <button
                  onClick={openFriendsList}
                  title="Tìm người dùng để nhắn tin"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <SquarePen className="h-4 w-4" />
                </button>
              </div>
              <div className="relative mt-2.5 flex items-center">
                <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo tên hoặc @username"
                  className="h-9 w-full rounded-xl border border-slate-800 bg-[#070d1a] pr-3 pl-8 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {searchQuery.trim() ? (
                <div className="space-y-1">
                  <div className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-500">
                    {searching ? "Đang tìm..." : "Kết quả người dùng"}
                  </div>
                  {searchResults.length === 0 && !searching ? (
                    <p className="px-2 py-4 text-center text-xs text-slate-500">
                      Không tìm thấy người dùng nào.
                    </p>
                  ) : (
                    searchResults.map((u) => (
                      <button
                        key={u.id}
                        onClick={() => selectPeer(u, null)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition hover:bg-slate-800/70"
                      >
                        <UserAvatar
                          username={u.username}
                          fullName={u.fullName}
                          avatar={u.avatar}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1 text-xs font-semibold text-white">
                            <span className="truncate">
                              {u.fullName || u.username}
                            </span>
                            {u.isVerified && <VerifiedBadge className="h-3.5 w-3.5" />}
                          </div>
                          <div className="truncate text-[11px] text-slate-400">
                            @{u.username}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              ) : conversations.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs leading-relaxed text-slate-500">
                  Chưa có đoạn chat nào. Tìm một người dùng ở ô phía trên để bắt
                  đầu.
                </div>
              ) : (
                <div className="space-y-1">
                  {conversations.map((c) => {
                    const isActive = activePeer?.id === c.peer.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => selectPeer(c.peer, c.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition ${
                          isActive
                            ? "bg-blue-600/20 border border-blue-500/30"
                            : "hover:bg-slate-800/60"
                        }`}
                      >
                        <UserAvatar
                          username={c.peer.username}
                          fullName={c.peer.fullName}
                          avatar={c.peer.avatar}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex min-w-0 items-center gap-1 text-xs font-bold text-white">
                              <span className="truncate">
                                {c.peer.fullName || c.peer.username}
                              </span>
                              {c.peer.isVerified && (
                                <VerifiedBadge className="h-3.5 w-3.5" />
                              )}
                            </div>
                            {c.unreadCount > 0 && (
                              <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                {c.unreadCount}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-slate-400">
                            {c.lastMessage
                              ? `${c.lastMessage.senderId === user.id ? "Bạn: " : ""}${c.lastMessage.content}`
                              : `@${c.peer.username}`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Active Chat Thread */}
          <div className="flex min-h-0 flex-col bg-[#0b1324]">
            {!activePeer ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-slate-500">
                <MessageSquare className="h-9 w-9 text-slate-600" />
                <p className="mt-3 text-sm font-medium text-slate-400">
                  Chọn một đoạn chat hoặc tìm người dùng để bắt đầu nhắn tin.
                </p>
              </div>
            ) : (
              <>
                {/* Peer Header */}
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar
                      username={activePeer.username}
                      fullName={activePeer.fullName}
                      avatar={activePeer.avatar}
                      size="md"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                        <span>
                          {activePeer.fullName || activePeer.username}
                        </span>
                        {activePeer.isVerified && (
                          <VerifiedBadge className="h-4 w-4" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        @{activePeer.username}
                        {activePeer.role === "admin" ? " • Quản trị viên" : ""}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleFriend(activePeer)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      isFriend
                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "border-slate-700 bg-[#070d1a] text-slate-200 hover:border-slate-600"
                    }`}
                  >
                    {isFriend ? (
                      <>
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Bạn bè</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Kết bạn</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Messages Feed */}
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {messages.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      Hãy gửi lời chào đến @{activePeer.username}!
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMine = m.senderId === user.id;
                      return (
                        <div
                          key={m.id}
                          className={`flex ${
                            isMine ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                              isMine
                                ? "bg-blue-600 text-white"
                                : "border border-slate-800 bg-[#111c33] text-slate-200"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">
                              {m.content}
                            </p>
                            <div
                              className={`mt-1 text-[10px] ${
                                isMine ? "text-blue-200" : "text-slate-500"
                              }`}
                            >
                              {new Date(m.createdAt).toLocaleTimeString(
                                "vi-VN",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Message Composer */}
                <form
                  onSubmit={handleSend}
                  className="flex items-center gap-2 border-t border-slate-800 p-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Nhắn tin tới @${activePeer.username}...`}
                    className="h-10 flex-1 rounded-xl border border-slate-800 bg-[#070d1a] px-3.5 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Gửi</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Friends & People Modal */}
      {friendsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setFriendsModalOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-700 bg-[#0b1324] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                Bạn bè & Thành viên
              </h3>
              <button
                onClick={() => setFriendsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {friends.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold uppercase text-slate-400">
                  Danh sách bạn bè ({friends.length})
                </div>
                <div className="space-y-2">
                  {friends.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070d1a] p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          username={f.username}
                          fullName={f.fullName}
                          avatar={f.avatar}
                          size="sm"
                        />
                        <div>
                          <div className="flex items-center gap-1 text-xs font-bold text-white">
                            <span>{f.fullName || f.username}</span>
                            {f.isVerified && (
                              <VerifiedBadge className="h-3.5 w-3.5" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            @{f.username}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setFriendsModalOpen(false);
                          selectPeer(f, null);
                        }}
                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                      >
                        Nhắn tin
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              <div className="mb-2 text-xs font-semibold uppercase text-slate-400">
                Thành viên trong hệ thống
              </div>
              <div className="space-y-2">
                {searchResults.map((u) => {
                  const isF = friends.some((f) => f.id === u.id);
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#070d1a] p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          username={u.username}
                          fullName={u.fullName}
                          avatar={u.avatar}
                          size="sm"
                        />
                        <div>
                          <div className="flex items-center gap-1 text-xs font-bold text-white">
                            <span>{u.fullName || u.username}</span>
                            {u.isVerified && (
                              <VerifiedBadge className="h-3.5 w-3.5" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            @{u.username}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleFriend(u)}
                          className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                        >
                          {isF ? "Đã kết bạn" : "+ Kết bạn"}
                        </button>
                        <button
                          onClick={() => {
                            setFriendsModalOpen(false);
                            selectPeer(u, null);
                          }}
                          className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500"
                        >
                          Nhắn
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
