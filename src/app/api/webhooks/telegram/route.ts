import { NextRequest, NextResponse } from "next/server";
import {
  deriveTelegramWebhookSecret,
  resolveTelegramCreds,
} from "@/lib/telegram";
import {
  processTelegramCallbackQuery,
  type TelegramCallbackQuery,
} from "@/lib/telegram-callbacks";

export async function POST(req: NextRequest) {
  try {
    const { token, chatId } = await resolveTelegramCreds();
    if (!token || !chatId) {
      return NextResponse.json(
        { error: "Telegram Bot chưa được cấu hình" },
        { status: 403 }
      );
    }

    const expectedSecret = deriveTelegramWebhookSecret(token);
    const providedSecret =
      req.headers.get("x-telegram-bot-api-secret-token")?.trim() ?? "";
    if (!providedSecret || providedSecret !== expectedSecret) {
      return NextResponse.json({ error: "Invalid Telegram secret" }, { status: 401 });
    }

    const body = (await req.json()) as { callback_query?: TelegramCallbackQuery };
    if (!body.callback_query) {
      return NextResponse.json({ ok: true });
    }

    const outcome = await processTelegramCallbackQuery(body.callback_query, {
      token,
      chatId,
    });
    return NextResponse.json({ ok: true, outcome: outcome.status });
  } catch (error) {
    console.error("POST /api/webhooks/telegram error:", error);
    return NextResponse.json(
      { error: "Lỗi xử lý Telegram webhook" },
      { status: 500 }
    );
  }
}
