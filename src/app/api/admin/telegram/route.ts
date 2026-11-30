import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-api";
import { sendTelegramMessage, setTelegramWebhook } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  const authError = await requireAdmin();
  if (authError) return authError;

  try {
    const body = await req.json();
    const action = body?.action;
    const botToken = String(body?.botToken ?? "").trim();
    const chatId = String(body?.chatId ?? "").trim();

    if (action === "detect") {
      if (!botToken) {
        return NextResponse.json(
          { error: "Vui lòng nhập Bot Token trước khi tự động lấy Chat ID." },
          { status: 400 }
        );
      }

      const res = await fetch(
        `https://api.telegram.org/bot${encodeURIComponent(botToken)}/getUpdates?limit=10`,
        { signal: AbortSignal.timeout(6000) }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        description?: string;
        result?: Array<{
          message?: {
            chat?: { id?: number; username?: string; first_name?: string; title?: string };
          };
        }>;
      };

      if (!res.ok || !data.ok) {
        const desc = data.description || "Bot Token không hợp lệ.";
        const friendly = desc.toLowerCase().includes("webhook")
          ? "Bot đang bật Webhook duyệt nhanh (Chat ID đã hoạt động). Nếu cần quét lại /start hãy tắt webhook trước."
          : desc;
        return NextResponse.json({ error: friendly }, { status: 400 });
      }

      const updates = data.result ?? [];
      for (let i = updates.length - 1; i >= 0; i--) {
        const chat = updates[i]?.message?.chat;
        if (chat?.id !== undefined) {
          return NextResponse.json({
            chatId: String(chat.id),
            chatLabel: chat.title || chat.username || chat.first_name || String(chat.id),
          });
        }
      }

      return NextResponse.json(
        {
          error:
            "Chưa thấy tin nhắn nào gửi tới Bot. Hãy mở Bot trên Telegram và bấm Start (hoặc nhắn /start), rồi bấm lại nút này.",
        },
        { status: 404 }
      );
    }

    if (action === "test") {
      const result = await sendTelegramMessage(
        "🔔 <b>Test thành công!</b>\nAI Store đã kết nối với Telegram Bot của bạn. Khi khách đặt đơn mới, hệ thống sẽ tự động báo về đây.",
        { token: botToken, chatId }
      );

      if (!result.ok) {
        return NextResponse.json(
          { error: result.error || "Không gửi được tin nhắn test" },
          { status: 400 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    if (action === "set_webhook") {
      const origin = String(body?.origin ?? req.nextUrl.origin ?? "").trim();
      const cleanOrigin = origin.replace(/\/+$/, "");
      if (!cleanOrigin.startsWith("https://")) {
        return NextResponse.json(
          {
            error:
              "Telegram yêu cầu URL HTTPS công khai (chỉ bật được khi chạy trên link Vercel HTTPS hoặc Tunnel, không bật trực tiếp trên http://localhost).",
          },
          { status: 400 }
        );
      }

      const webhookUrl = `${cleanOrigin}/api/webhooks/telegram`;
      const result = await setTelegramWebhook(webhookUrl, {
        token: botToken,
        chatId,
      });
      if (!result.ok) {
        return NextResponse.json(
          { error: result.error || "Không thể bật Webhook Telegram" },
          { status: 400 }
        );
      }

      return NextResponse.json({ ok: true, webhookUrl });
    }

    return NextResponse.json({ error: "Action không hợp lệ" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/admin/telegram error:", error);
    return NextResponse.json(
      { error: "Lỗi kết nối Telegram API" },
      { status: 500 }
    );
  }
}
